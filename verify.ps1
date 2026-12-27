# ==========================================================================
# Locker Notes — Automated Verification Program
# Audits index.html, class.html, style.css, index.js, class.js, sw.js:
#   (a) balanced HTML <div>/<section> tags and CSS {} braces
#   (b) every getElementById(...) and onclick="..." resolves to a real
#       ID/function, zero broken references
#   (c) zero emoji characters
#   (d) WORKER_URL and callTeacher() completely untouched
# Usage:  powershell -ExecutionPolicy Bypass -File verify.ps1
# ==========================================================================
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$script:pass = 0; $script:fail = 0
function Check([string]$name, [bool]$ok, [string]$detail){
  if($ok){ $script:pass++; Write-Host ("  PASS  " + $name + $(if($detail){"   [$detail]"})) -ForegroundColor Green }
  else   { $script:fail++; Write-Host ("  FAIL  " + $name + $(if($detail){"   [$detail]"})) -ForegroundColor Red }
}
function ReadText([string]$f){ return [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot $f)) }

Write-Host "`n=== (a) Tag & brace balance ===" -ForegroundColor Cyan
foreach($f in @('index.html','class.html')){
  $c = ReadText $f
  $dO=([regex]::Matches($c,'<div\b')).Count;  $dC=([regex]::Matches($c,'</div>')).Count
  $sO=([regex]::Matches($c,'<section\b')).Count; $sC=([regex]::Matches($c,'</section>')).Count
  Check "$f <div> balance"     ($dO -eq $dC) "$dO open / $dC close"
  Check "$f <section> balance" ($sO -eq $sC) "$sO open / $sC close"
}
$css = ReadText 'style.css'
$bO=([regex]::Matches($css,'\{')).Count; $bC=([regex]::Matches($css,'\}')).Count
Check "style.css {} brace balance" ($bO -eq $bC) "$bO open / $bC close"

Write-Host "`n=== (b) ID & handler resolution ===" -ForegroundColor Cyan
# Collect every ID that can exist: static HTML ids + ids assigned by JS (.id = 'x')
function Get-KnownIds([string[]]$files){
  $set = New-Object 'System.Collections.Generic.HashSet[string]'
  foreach($f in $files){
    $c = ReadText $f
    foreach($m in [regex]::Matches($c,'id="([^"]+)"')){ [void]$set.Add($m.Groups[1].Value) }
    foreach($m in [regex]::Matches($c,"\.(?:id)\s*=\s*'([^']+)'")){ [void]$set.Add($m.Groups[1].Value) }
    foreach($m in [regex]::Matches($c,'\.(?:id)\s*=\s*"([^"]+)"')){ [void]$set.Add($m.Groups[1].Value) }
  }
  return $set
}
function Get-ElementByIdRefs([string[]]$files){
  $refs = New-Object 'System.Collections.Generic.HashSet[string]'
  foreach($f in $files){
    $c = ReadText $f
    foreach($m in [regex]::Matches($c,"getElementById\(\s*'([^']+)'\s*\)")){ [void]$refs.Add($m.Groups[1].Value) }
    foreach($m in [regex]::Matches($c,'getElementById\(\s*"([^"]+)"\s*\)')){ [void]$refs.Add($m.Groups[1].Value) }
  }
  return $refs
}
$pairs = @(
  @{ name='index.html + index.js'; html='index.html'; js=@('index.js','data.js') },
  @{ name='class.html + class.js'; html='class.html'; js=@('class.js','data.js') }
)
foreach($p in $pairs){
  $known = Get-KnownIds (@($p.html) + $p.js)
  $refs  = Get-ElementByIdRefs $p.js
  $missing = @(); foreach($r in $refs){ if(-not $known.Contains($r)){ $missing += $r } }
  Check "$($p.name): all getElementById targets exist" ($missing.Count -eq 0) $(if($missing){"MISSING: " + ($missing -join ', ')}else{"$($refs.Count) unique refs checked"})
}
# onclick="fn(...)" in HTML must resolve to a real function in the JS files
$htmlFns = New-Object 'System.Collections.Generic.HashSet[string]'
foreach($f in @('index.html','class.html')){
  $c = ReadText $f
  foreach($m in [regex]::Matches($c,'onclick="([A-Za-z_$][A-Za-z0-9_$]*)\s*\(')){ [void]$htmlFns.Add($m.Groups[1].Value) }
}
$defined = New-Object 'System.Collections.Generic.HashSet[string]'
foreach($f in @('index.js','class.js','data.js')){
  $c = ReadText $f
  foreach($m in [regex]::Matches($c,'function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(')){ [void]$defined.Add($m.Groups[1].Value) }
  foreach($m in [regex]::Matches($c,'(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:async\s+)?(?:function|\()')){ [void]$defined.Add($m.Groups[1].Value) }
}
$broken = @(); foreach($fn in $htmlFns){ if(-not $defined.Contains($fn)){ $broken += $fn } }
Check "all onclick handlers resolve to real functions" ($broken.Count -eq 0) $(if($broken){"BROKEN: " + ($broken -join ', ')}else{"$($htmlFns.Count) handlers checked"})

Write-Host "`n=== (c) Emoji scan ===" -ForegroundColor Cyan
$emojiHits = @()
foreach($f in @('index.html','class.html','style.css','index.js','class.js','sw.js')){
  $c = ReadText $f
  foreach($m in [regex]::Matches($c,'[\uD800-\uDBFF][\uDC00-\uDFFF]')){ $emojiHits += ($f + '@' + $m.Index) }
}
Check "zero emoji characters in all 6 files" ($emojiHits.Count -eq 0) $(if($emojiHits){$emojiHits -join ', '}else{'6 files scanned'})

Write-Host "`n=== (d) WORKER_URL & callTeacher() untouched ===" -ForegroundColor Cyan
$cj = ReadText 'class.js'
Check 'WORKER_URL constant intact' ($cj.Contains('const WORKER_URL = "https://locker-notes-ai.aditya012345gupta.workers.dev"'))
Check 'fetch(WORKER_URL, ...) call intact' ($cj.Contains('fetch(WORKER_URL'))
Check 'callTeacher() definition intact' ($cj.Contains('async function callTeacher(payload)'))
$callCount = ([regex]::Matches($cj,'callTeacher\(')).Count
Check 'callTeacher() call sites present (>= 4 incl. definition)' ($callCount -ge 4) "$callCount occurrences"

Write-Host "`n=== Bonus: above-the-fold bento layout ===" -ForegroundColor Cyan
$ch = ReadText 'class.html'
$ib = $ch.IndexOf('bento-grid'); $ih = $ch.IndexOf('id="howto"'); $ip = $ch.IndexOf('class="page-top"')
Check 'compact .page-top header present' ($ip -ge 0)
Check '.bento-grid directly after header (before #howto/#plan/#topics)' (($ib -gt $ip) -and ($ib -lt $ih))
Check 'no tall hero spacer section above bento' (-not $ch.Contains('padding-top:34px'))

Write-Host ("`n=== SUMMARY: {0} passed, {1} failed ===" -f $script:pass, $script:fail) -ForegroundColor $(if($script:fail -gt 0){'Red'}else{'Green'})
if($script:fail -gt 0){ exit 1 } else { exit 0 }