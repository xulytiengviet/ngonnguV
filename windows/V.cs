// Ngôn ngữ V for Windows. UI / compiler / R are loaded from a verified local directory.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly:AssemblyTitle("Ngôn ngữ V")]
[assembly:AssemblyCompany("Long Ngo")]
[assembly:AssemblyProduct("Ngôn ngữ V")]
[assembly:AssemblyDescription("Tính toán và phân tích tiếng Việt bằng CVNSS4.0")]
[assembly:AssemblyVersion(Build.Version+".0")]
[assembly:AssemblyFileVersion(Build.Version+".0")]

internal static class Program {
    internal static readonly string Root=AppDomain.CurrentDomain.BaseDirectory;
    internal static readonly Encoding Utf8=new UTF8Encoding(false,true);
    internal static readonly JavaScriptSerializer Json=new JavaScriptSerializer { MaxJsonLength=16*1024*1024 };
    internal static string Mode="view", Code="", Data="", Name="", Output;
    internal static int Result=1;
    internal static bool Batch { get { return Mode=="audit" || Mode=="run"; } }

    static string Digest(string path) {
        using(var sha=SHA256.Create())
        using(var f=File.OpenRead(path)) return BitConverter.ToString(sha.ComputeHash(f)).Replace("-","").ToLowerInvariant();
    }
    static void Verify() {
        var list=Path.Combine(Root,"files.sha256");
        if (Digest(list)!=Build.Checksum) throw new InvalidDataException("Sai danh mục files.sha256");
        foreach (var row in File.ReadAllLines(list,Utf8)) {
            var file=row.Substring(66);
            if (Digest(Path.Combine(Root,file))!=row.Substring(0,64))
                throw new InvalidDataException("Sai SHA-256 của "+file);
        }
    }
    static string Read(string path,int limit) {
        if(new FileInfo(path).Length>4L*limit) throw new InvalidDataException("Tệp quá lớn");
        string text=File.ReadAllText(path,Utf8);
        if(text.Length>limit||text.Contains("\0"))throw new InvalidDataException("Kiểm tra dung lượng và mã UTF-8");
        return text;
    }
    static void Options(string[] a) {
        if(a.Length==0) return;
        if(a[0]=="--audit" && a.Length==2) { Mode="audit"; Output=Path.GetFullPath(a[1]); }
        else if(a[0]=="--run" && (a.Length==3||a.Length==4)) {
            Mode="run"; Output=Path.GetFullPath(a[2]); Name=Path.GetFileName(a[1]);
            Code=Read(a[1],131072);
            if(a.Length==4)Data=Read(a[3],524288);
        } else if(a.Length==1 && (a[0].EndsWith(".v",StringComparison.OrdinalIgnoreCase) || a[0].EndsWith(".vqn",StringComparison.OrdinalIgnoreCase))) {
            Mode="open"; Name=Path.GetFileName(a[0]); Code=Read(a[0],131072);
        } else throw new ArgumentException("V.exe [bai.v | bai.vqn]  |  V.exe --audit bao-cao.json  |  V.exe --run bai.v ket-qua.txt [du-lieu.txt]");
        if(Output!=null&&File.Exists(Output))throw new IOException("Tệp kết quả đã tồn tại");
    }
    internal static void Save(string text) {
        using(var f=new FileStream(Output,FileMode.CreateNew,FileAccess.Write))
        using(var w=new StreamWriter(f,Utf8)) w.Write(text);
    }
    internal static void Fail(Exception e) {
        Result=1;
        if(Batch) {
            try { if(Output!=null&&!File.Exists(Output)) Save(Json.Serialize(new {ok=false,error=e.Message})); }
            catch(IOException){} catch(UnauthorizedAccessException){}
        } else {
            MessageBox.Show(e.Message+"\n\nCần .NET Framework 4.8 và Microsoft Edge WebView2 Runtime. Xem HUONG-DAN.txt trong thư mục cài đặt.",
                "Ngôn ngữ V",MessageBoxButtons.OK,MessageBoxIcon.Error);
        }
    }
    [STAThread] public static int Main(string[] args) {
        try {
            Options(args);
            Verify();
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            using(var window=new Editor())Application.Run(window);
        }catch(Exception e){Fail(e);}
        return Result;
    }
}

internal sealed class Editor : Form {
    const string Host="ngonnguv.example";
    const string Origin="https://"+Host+"/";
    readonly WebView2 view=new WebView2();
    readonly Timer timer=new Timer { Interval=310000 };
    readonly string site=Path.Combine(Program.Root,"site");
    bool done,delivered;
    string details="";

    public Editor(){
        Text="Ngôn ngữ V "+Build.Version+" · "+Build.Arch;
        Width=1320;Height=940;MinimumSize=new Size(740,540);
        StartPosition=FormStartPosition.CenterScreen;
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        view.Dock=DockStyle.Fill; Controls.Add(view);
        Shown+=Start;
        timer.Tick+=(s,e)=>Fail(new TimeoutException("Quá thời gian. "+details));
        FormClosed+=(s,e)=>{timer.Dispose();if(!Program.Batch&&!done)Program.Result=0;};
    }
    void Fail(Exception error){
        if(done)return;
        done=true;timer.Stop();Program.Fail(error);BeginInvoke(new Action(Close));
    }
    static bool Local(Uri u) {return u.Scheme=="https" && u.IsDefaultPort && u.Host==Host;}
    static void Link(Uri u,bool clicked) {
        if(!clicked||u.Scheme!="https"||!u.IsDefaultPort)return;
        if(u.Host=="github.com"||u.Host=="xulytiengviet.github.io"||u.Host=="www.tiobe.com"||u.Host=="developer.microsoft.com"){
            try{ Process.Start(new ProcessStartInfo(u.AbsoluteUri){UseShellExecute=true}); }
            catch(Exception e){MessageBox.Show(e.Message,"Ngôn ngữ V");}
        }
    }
    async void Start(object sender,EventArgs args) {
        try{
            if(Program.Batch)timer.Start();
            var profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"NgonNguV","WebView2-"+Build.Arch);
            var env=await CoreWebView2Environment.CreateAsync(null,profile);
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            core.Settings.AreHostObjectsAllowed=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.IsWebMessageEnabled=true;
            core.SetVirtualHostNameToFolderMapping(Host,site,CoreWebView2HostResourceAccessKind.Deny);
            // Older Windows MIME registries may not know .mjs. Use an explicit MIME type.
            core.AddWebResourceRequestedFilter(Origin+"*.mjs",CoreWebView2WebResourceContext.All,CoreWebView2WebResourceRequestSourceKinds.All);
            core.WebResourceRequested+=(s,e)=>{
                var uri=new Uri(e.Request.Uri);
                if(!Local(uri))return;
                string file=Path.GetFullPath(Path.Combine(site,uri.AbsolutePath.TrimStart('/')));
                if(!file.StartsWith(site+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase) ||
                   !file.EndsWith(".mjs",StringComparison.OrdinalIgnoreCase)||!File.Exists(file))return;
                e.Response=env.CreateWebResourceResponse(new MemoryStream(File.ReadAllBytes(file)),200,"OK",
                    "Content-Type: text/javascript; charset=utf-8\r\nCache-Control: no-store");
            };
            core.NewWindowRequested+=(s,e)=>{e.Handled=true;Link(new Uri(e.Uri),e.IsUserInitiated);};
            core.NavigationStarting+=(s,e)=>{
                var uri=new Uri(e.Uri);
                if(!Local(uri)){e.Cancel=true;Link(uri,e.IsUserInitiated);}
                else if(uri.AbsolutePath=="/"){
                    e.Cancel=true;BeginInvoke(new Action(()=>core.Navigate(Origin+"index.html"+uri.Query+uri.Fragment)));
                }
            };
            core.NavigationCompleted+=(s,e)=>{
                if(!e.IsSuccess && e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled)
                    Fail(new IOException("Không mở được giao diện V. "+e.WebErrorStatus));
            };
            core.WebMessageReceived+=Message;
            core.ProcessFailed+=(s,e)=>{
                if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited ||
                   e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited)
                    Fail(new IOException("WebView2 dừng. "+e.ProcessFailedKind));
            };
            if(Program.Batch){
                await core.AddScriptToExecuteOnDocumentCreatedAsync(
                  "window.addEventListener('error',e=>chrome.webview.postMessage({event:'diagnostic',text:e.message||e.target.src||'load'}),true);"+
                  "window.addEventListener('unhandledrejection',e=>chrome.webview.postMessage({event:'diagnostic',text:String(e.reason)}));");
            }
            core.Navigate(Origin+(Program.Batch?"windows.html":"index.html"));
        }catch(Exception ex){Fail(ex);}
    }
    void Message(object sender,CoreWebView2WebMessageReceivedEventArgs e){
        if(done)return;
        try {
            var uri=new Uri(e.Source);
            if(!Local(uri)||(uri.AbsolutePath!="/windows.html"&&uri.AbsolutePath!="/index.html"))return;
            if(Program.Batch&&uri.AbsolutePath!="/windows.html")return;
            var item=Program.Json.Deserialize<Dictionary<string,object>>(e.WebMessageAsJson);
            var kind=(string)item["event"];
            if(kind=="diagnostic"){details+=Convert.ToString(item["text"])+" ";return;}
            if(kind=="ready"){
                var environment=new { platform="Windows",arch=Environment.Is64BitProcess?"x64":"x86",
                    os64=Environment.Is64BitOperatingSystem,webview=view.CoreWebView2.Environment.BrowserVersionString,
                    filesSHA256=Build.Checksum };
                var request=new {mode=delivered?"view":Program.Mode,environment=environment,
                    code=delivered?"":Program.Code,data=delivered?"":Program.Data,name=Program.Name};
                delivered=true;
                view.CoreWebView2.PostWebMessageAsJson(Program.Json.Serialize(request));
                return;
            }
            if(!Program.Batch||!delivered||kind!=Program.Mode)return;
            bool ok;
            if(kind=="audit"){
                var report=(Dictionary<string,object>)item["report"];
                ok=(bool)report["ok"] && (int)report["passed"]==100 && (int)report["audio"]==10;
                Program.Save(Program.Json.Serialize(report)+"\n");
            } else {
                ok=(bool)item["ok"];
                Program.Save((string)item["text"]+"\n");
            }
            Program.Result=ok?0:2;
            done=true;timer.Stop();BeginInvoke(new Action(Close));
        }catch(Exception ex){Fail(ex);}
    }
}
