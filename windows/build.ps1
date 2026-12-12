# Run from a clean source checkout with PowerShell 7, Node 22 and Windows x64.
param([Parameter(Mandatory)][string]$Work)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$Work = [IO.Path]::GetFullPath($Work)
if (Test-Path $Work) { throw 'Choose a new work directory' }
$dest = Join-Path $Work 'out'
$stage = Join-Path $Work 'stage'
$sdk = Join-Path $Work 'sdk'
$inno = Join-Path $Work 'IS'
$null = New-Item -ItemType Directory -Path $Work,$stage,$dest
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
node tools/release.mjs --check
if ($LASTEXITCODE) { throw 'Source manifest failed' }

function Get-PinnedFile([string]$url,[string]$path,[string]$digest) {
    Invoke-WebRequest -Uri $url -OutFile $path -MaximumRetryCount 3
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $path).Hash -ne $digest) { throw "SHA256 $path" }
}
$webview = Join-Path $Work 'webview.zip'
Get-PinnedFile 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.3537.50/microsoft.web.webview2.1.0.3537.50.nupkg' $webview '5ea526bbd728adda0da4d31219267e96460494a427e4894c4e09d9f320f4b9aa'
Expand-Archive -LiteralPath $webview -DestinationPath $sdk
$webr = Join-Path $Work 'webr.tgz'
Invoke-WebRequest -Uri 'https://registry.npmjs.org/webr/-/webr-0.6.0.tgz' -OutFile $webr -MaximumRetryCount 3
$integrity = [Convert]::ToBase64String([Security.Cryptography.SHA512]::HashData([IO.File]::ReadAllBytes($webr)))
if ($integrity -cne 'M2b8m3/ZBk7XMIR7LD97s5k/9jUla83Z0Hl4b+WnrK7XmSMpZdajCiP3XkSzHKHDUgscHKe+lVUvk3aym8q0bw==') { throw 'WebR SHA512' }
tar -xzf $webr -C $Work
if ($LASTEXITCODE) { throw 'WebR archive' }
# The npm entry point targets Node. WebView2 must use the matching browser module.
Get-PinnedFile 'https://webr.r-wasm.org/v0.6.0/webr.mjs' (Join-Path $Work 'webr-browser.mjs') '4c04d3240de6cd3e7f59e081756168faa8566f8a8b97251400770939815c344a'
$compiler = Join-Path $Work 'innosetup-7.1.1-x64.exe'
Get-PinnedFile 'https://github.com/jrsoftware/issrc/releases/download/is-7_1_1/innosetup-7.1.1-x64.exe' $compiler '8a5a6711c3766a6e5fb74f280ba0e3551e719ce94538d901fdbd1f8f9920b3f0'
$install = Start-Process -FilePath $compiler -ArgumentList ('/CURRENTUSER /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /DIR="{0}"' -f $inno) -Wait -PassThru
if ($install.ExitCode -ne 0) { throw "ISCC installation $($install.ExitCode)" }
$csc = Join-Path $env:windir 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
# Draw the V logo with Windows GDI+ for the executable resources.
Add-Type -AssemblyName System.Drawing
$bitmap = [Drawing.Bitmap]::new(88,88)
$g = [Drawing.Graphics]::FromImage($bitmap)
$g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.Clear([Drawing.Color]::FromArgb(250,85,40))
foreach ($pairs in @('12,20 28,20 47,68 31,68','34,20 46,20 54,41 48,57','63,20 75,20 54,68 51,68 47,58')) {
    $points = foreach ($p in $pairs.Split(' ')) { $x,$y=$p.Split(','); [Drawing.Point]::new([int]$x,[int]$y) }
    $g.FillPolygon([Drawing.Brushes]::White,[Drawing.Point[]]$points)
}
$ico = Join-Path $stage 'v.ico'
$stream = [IO.File]::Create($ico)
$icon = [Drawing.Icon]::FromHandle($bitmap.GetHicon())
$icon.Save($stream)
$stream.Dispose(); $icon.Dispose(); $g.Dispose(); $bitmap.Dispose()

foreach ($arch in 'x86','x64') {
    node windows/stage.mjs $arch $sdk "$Work\package" $stage
    if ($LASTEXITCODE) { throw "Stage $arch" }
    $dir = Join-Path $stage "V-$arch"
    & $csc /nologo /target:winexe /optimize+ /codepage:65001 "/platform:$arch" "/win32icon:$ico" "/out:$dir\V.exe" /r:System.Drawing.dll /r:System.Web.Extensions.dll /r:System.Windows.Forms.dll "/r:$dir\Microsoft.Web.WebView2.Core.dll" "/r:$dir\Microsoft.Web.WebView2.WinForms.dll" "$stage\Build-$arch.cs" "$PSScriptRoot\V.cs"
    if ($LASTEXITCODE) { throw "Compile $arch" }
    & "$inno\ISCC.exe" /Qp "/DArch=$arch" "/DVersion=$version" "/DStage=$stage" "/DOut=$dest" "$PSScriptRoot\setup.iss"
    if ($LASTEXITCODE) { throw "Setup $arch" }
    [IO.Compression.ZipFile]::CreateFromDirectory($dir,"$dest\NgonNguV-$version-win-$arch-Portable.zip",[IO.Compression.CompressionLevel]::Optimal,$false)
}
Get-ChildItem $dest | Select-Object Name,Length
