// Both the desktop audit and the public test page run actual source through the IDE backend.
import {version} from '../src/catalog.mjs';
import {fromCqn} from '../src/parser.mjs';
import {evaluate} from '../src/compiler.mjs';
import {runtime,runR,stopR,desktop} from './engine.mjs';
import {samples} from './samples.mjs';
import {authenticate} from './verify.mjs';
import {$,art,download} from './ui.mjs';

const bridge=desktop?window.chrome?.webview:null;
const base='https://github.com/xulytiengviet/ngonnguV/releases/';
// The installer has its own release cycle. Never link to an unpublished tag.
const installer='0.4.1';
const tag='v'+installer+'-windows';
const assets=base+'download/'+tag+'/';
const label=(id,text)=>$(id).textContent=text;
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
  b=>b.toString(16).padStart(2,'0')).join('');
const utf8=s=>new TextEncoder().encode(s);
let environment={platform:'Web'},report,active=false,automatic=false;
art();
label('version',version);
if(desktop){
  $('install').hidden=true;
  label('heading','Kiểm tra 100 bài');
  label('suite','Đối chiếu với R');
}else{
  label('installerVersion',installer);
  for(const arch of ['x64','x86']) $(arch).href=assets+'NgonNguV-'+installer+'-win-'+arch+'-Setup.exe';
  $('artifacts').href=base+'tag/'+tag;
  $('sums').href=assets+'SHA256SUMS';
}
function status(text,failed=false){
  label('state',text);
  $('state').classList.toggle('failed',failed);
}
function append(s,item){
  const li=document.createElement('li');
  const file=document.createElement('small'),title=document.createElement('span'),result=document.createElement('b');
  file.textContent=s.file;
  title.textContent=s.title;
  result.textContent=item.ok?(item.wavBytes?'Đạt · WAV':'Đạt'):item.error;
  li.classList.toggle('failed',!item.ok);
  li.append(file,title,result);$('cases').append(li);
}
async function check(s,manifest,lib){
  const item={id:s.lesson,file:s.file,ok:false};
  try{
    const path='examples/100/'+s.file;
    const response=await fetch(path);
    if(!response.ok)throw Error('Không đọc được '+path);
    const bytes=await response.arrayBuffer();
    item.sourceSHA256=await hash(bytes);
    if(item.sourceSHA256!==manifest.files[path])throw Error('Sai SHA-256 của mã nguồn');
    const code=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    if(code!==s.code||fromCqn(s.cqn)!==code)throw Error('Mã trong tệp, trình soạn thảo và bản chuyển từ Quốc ngữ khác nhau');
    const {result}=await evaluate(code,{runtime:lib,data:s.data},r=>runR(r,()=>{}));
    const text=result.text.trimEnd(),expected=s.out.trimEnd();
    item.outputSHA256=await hash(utf8(text));
    item.referenceSHA256=await hash(utf8(expected));
    if(text!==expected)throw Error('Kết quả khác R');
    if(Boolean(result.wav)!==s.sound)throw Error('Sai trạng thái âm thanh');
    if(s.sound){
      const wav=await result.wav.arrayBuffer(),head=new DataView(wav);
      if(wav.byteLength<=44||head.getUint32(0)!==0x52494646||head.getUint32(8)!==0x57415645||
        head.getUint16(20,true)!==1||head.getUint16(22,true)!==1||head.getUint16(34,true)!==16||
        head.getUint32(40,true)!==wav.byteLength-44)throw Error('Sai định dạng WAV PCM');
      item.wavBytes=wav.byteLength;
      item.wavSHA256=await hash(wav);
    }
    item.ok=true;
  }catch(e){item.error=String(e.message||e).slice(0,400)}
  return item;
}
async function suite(){
  if(active)return;
  active=true;
  $('cases').replaceChildren();$('meter').value=0;$('save').hidden=true;$('start').disabled=true;
  status('Đang kiểm tra chữ ký và nạp WebR…');
  report={version,...environment,started:new Date().toISOString(),ok:false,passed:0,audio:0,results:[]};
  const timer=setTimeout(()=>{stopR();status('Quá thời gian chạy',true)},240000);
  try{
    const {manifest,digest}=await authenticate();
    report.manifestSHA256=digest;
    const lib=await runtime();
    if(samples.length!==100||samples.some((s,i)=>s.lesson!==i+1||s.file!==String(i+1).padStart(3,'0')+'.v'))
      throw Error('Danh sách bài không liên tục');
    for(const s of samples){
      status(s.lesson+' / 100 · '+s.title);
      const item=await check(s,manifest,lib);
      if(item.ok)report.passed++;
      if(item.ok&&item.wavBytes)report.audio++;
      report.results.push(item);
      append(s,item);$('meter').value=s.lesson;
    }
    report.ok=report.passed===100&&report.audio===10;
    status('Đạt '+report.passed+'/100 bài · '+report.audio+'/10 tệp WAV',!report.ok);
  }catch(e){
    report.error=String(e.message||e);status(report.error,true);
  }finally{
    clearTimeout(timer);stopR();report.finished=new Date().toISOString();
    active=false;$('start').disabled=false;$('save').hidden=false;
    if(automatic)bridge.postMessage({event:'audit',report});
  }
}
$('start').onclick=suite;
$('save').onclick=()=>download('NgonNguV-'+version+'-audit.json',JSON.stringify(report,null,2)+'\n');
$('start').disabled=false;status('Sẵn sàng');
if(bridge){
  bridge.addEventListener('message',async({data:job})=>{
    environment=job.environment;
    label('suite','Windows '+environment.arch+' · WebR 0.6.0');
    if(job.mode==='audit'){automatic=true;await suite()}
    if(job.mode==='run'){
      $('start').disabled=true;
      label('heading','Chạy chương trình V');
      label('intro',job.name);
      status('Đang chạy…');
      try{
        const {result}=await evaluate(job.code,{cqn:/\.vqn$/i.test(job.name),runtime:await runtime(),data:job.data},r=>runR(r,()=>{}));
        bridge.postMessage({event:'run',ok:true,text:result.text});
      }catch(e){bridge.postMessage({event:'run',ok:false,text:String(e.message||e)})}
      finally{stopR()}
    }
  },{once:true});
  bridge.postMessage({event:'ready'});
}
