param([Parameter(Mandatory)][string]$Work)
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$Work=[IO.Path]::GetFullPath($Work)
$dest=Join-Path $Work 'out'
$version=(Get-Content package.json -Raw | ConvertFrom-Json).version
function Invoke-Checked([string]$file,[string]$parameters,[int]$expected=0,[string]$result='') {
    $proc=Start-Process -FilePath $file -ArgumentList $parameters -PassThru
    if (!$proc.WaitForExit(340000)) { $proc.Kill(); throw "Timeout $file" }
    if ($proc.ExitCode -ne $expected) {
        if ($result -and (Test-Path $result)) {
            $body=Get-Content -LiteralPath $result -Raw
            Write-Host $body.Substring(0,[Math]::Min($body.Length,1400))
        }
        throw "$file exited $($proc.ExitCode), expected $expected"
    }
}
function Get-Machine([string]$file) {
    $b=[IO.File]::ReadAllBytes($file)
    $pos=[BitConverter]::ToInt32($b,60)
    if ([BitConverter]::ToUInt32($b,$pos) -ne 17744) { throw 'Invalid PE' }
    return [BitConverter]::ToUInt16($b,($pos+4))
}
function Check-Report([string]$path,[string]$arch) {
    $r=Get-Content -LiteralPath $path -Raw | ConvertFrom-Json
    if (!$r.ok -or $r.arch -ne $arch -or $r.passed -ne 100 -or $r.audio -ne 10 -or $r.results.Count -ne 100 -or $r.version -ne $version) { throw "Audit $arch" }
    if ((Get-FileHash release/manifest.json).Hash -ne $r.manifestSHA256) { throw 'Manifest mismatch' }
    foreach ($i in 1..100) {
        $row=$r.results[$i-1]
        $name='{0:d3}.v' -f $i
        if (!$row.ok -or $row.id -ne $i -or $row.file -ne $name -or $row.referenceSHA256 -ne $row.outputSHA256 -or (Get-FileHash "examples/100/$name").Hash -ne $row.sourceSHA256) { throw "Result $name" }
    }
    Write-Host "PASS · $arch · $($r.passed)/100 · WAV $($r.audio)/10 · WebView2 $($r.webview) · os64=$($r.os64)"
}
foreach ($arch in 'x86','x64') {
    $machine=if ($arch -eq 'x86') { 0x014c } else { 0x8664 }
    $setup="$dest\NgonNguV-$version-win-$arch-Setup.exe"
    $target="$Work\Cài đặt $arch"
    if (Test-Path $target) { throw 'Test directory exists' }
    if ((Get-Machine $setup) -ne $machine) { throw "Setup PE $arch" }
    Invoke-Checked $setup ('/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /NOICONS /DIR="{0}"' -f $target)
    $exe="$target\V.exe"
    if ((Get-Machine $exe) -ne $machine -or (Get-Machine "$target\WebView2Loader.dll") -ne $machine) { throw "App PE $arch" }
    Write-Host "$arch installer, app and WebView2Loader machine type $machine"
    $report="$dest\audit-$arch.json"
    Invoke-Checked $exe ('--audit "{0}"' -f $report) 0 $report
    Check-Report $report $arch
    $sample="$target\site\examples\100\001.v"
    $data="$Work\dữ liệu $arch.txt"
    Set-Content $data 'Tôi yêu Bến Tre!' -Encoding utf8NoBOM -NoNewline
    $out="$Work\result-$arch.txt"
    Invoke-Checked $exe ('--run "{0}" "{1}" "{2}"' -f $sample,$out,$data) 0 $out
    if ((Get-Content $out -Raw).TrimEnd() -cne "tôi yêu bến tre`n4") { throw 'Unicode input' }
    $qn="$Work\bai-$arch.vqn"
    Set-Content $qn 'in_ra(đếm_tiếng(dữ_liệu()))' -Encoding utf8NoBOM
    $qnOut="$Work\cqn-$arch.txt"
    Invoke-Checked $exe ('--run "{0}" "{1}" "{2}"' -f $qn,$qnOut,$data) 0 $qnOut
    if ((Get-Content $qnOut -Raw).TrimEnd() -cne '4') { throw 'Quoc ngu .vqn' }
    $bad="$Work\bad-$arch.v"
    Set-Content $bad 'in_ra(1 + )' -Encoding utf8NoBOM
    $errorPath="$Work\syntax-$arch.txt"
    Invoke-Checked $exe ('--run "{0}" "{1}"' -f $bad,$errorPath) 2 $errorPath
    if ((Get-Content $errorPath -Raw) -notmatch '1:11') { throw 'Missing syntax position' }
    $zip="$dest\NgonNguV-$version-win-$arch-Portable.zip"
    $portable="$Work\portable-$arch"
    [IO.Compression.ZipFile]::ExtractToDirectory($zip,$portable)
    foreach ($f in Get-ChildItem -LiteralPath $portable -Recurse -File) {
        $other=Join-Path $target ([IO.Path]::GetRelativePath($portable,$f.FullName))
        if ((Get-FileHash $f.FullName).Hash -ne (Get-FileHash $other).Hash) { throw "Installed drift $other" }
    }
    $portableReport="$Work\portable-$arch.json"
    Invoke-Checked "$portable\V.exe" ('--audit "{0}"' -f $portableReport) 0 $portableReport
    Check-Report $portableReport $arch
    # A changed example in the isolated test copy must be rejected before execution.
    Add-Content "$portable\site\examples\100\100.v" '# test'
    $fail="$Work\modified-$arch.json"
    Invoke-Checked "$portable\V.exe" ('--audit "{0}"' -f $fail) 1 $fail
    if ((Get-Content $fail -Raw) -notmatch 'SHA-256') { throw 'Expected integrity error' }
    Invoke-Checked "$target\unins000.exe" '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART'
    for ($poll=0;$poll -lt 30 -and (Test-Path $exe);$poll++) {Start-Sleep -Seconds 1}
    if (Test-Path $exe) {throw 'Uninstall failed'}
    Write-Host "PASS $arch · custom input, syntax, portable parity, integrity, uninstall"
}
