# run.ps1: drives a headless Chrome through its debugging port (how to start it: docs/TESTING.md).
#   powershell -NoProfile -ExecutionPolicy Bypass -File tests/browser/run.ps1 -steps FILE.txt [-tab NAME] [-port 9333] [-own]
# -tab   a browser tab of your own. It stays open between two calls, so the game keeps its state. Two tabs are two players.
# -own   a new tab gets its own storage and login, like another device
# The steps file has one step per line:
#   size 740 360 1.5 [touch]     width, height, pixels per point; touch: a phone with fingers (remembered for the tab)
#   open URL                     opens a page and waits until it is there
#   wait 800                     milliseconds of real time
#   js KP.toMenu(); KP.state     one line of JavaScript (await works); the last value is printed
#   file scenes.js               the same from a file beside this script
#   mouse move|down|up X Y [left|right]        key CODE [NUMBER]
#   shot NAME                    a picture: shots/NAME.png
#   pic NAME                     the same, and a line "pic NAME HASH" (equal pictures have equal hashes)
#   errors                       what the page has complained about so far
param([string]$steps, [string]$tab = 'main', [int]$port = 9333, [switch]$own)
$ErrorActionPreference = 'Stop'; [Console]::OutputEncoding = [Text.Encoding]::UTF8
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path; $map = Join-Path $dir 'tabs.json'; $shots = Join-Path $dir 'shots'; $sizeFile = Join-Path $dir "size-$tab.txt"
$none = [Threading.CancellationToken]::None; $dot = [Globalization.CultureInfo]::InvariantCulture
if (-not (Test-Path $shots)) { [void](New-Item -ItemType Directory $shots) }

# ---------- the tab: every one gets a window of its own, so that all of them run at full speed at the same time ----------
function Get-Tabs { $t = @{}; if (Test-Path $map) { (Get-Content -Raw $map | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $t[$_.Name] = $_.Value } }; $t }
$tabs = Get-Tabs; $t = $null
if ($tabs[$tab]) { $t = (Invoke-RestMethod "http://127.0.0.1:$port/json/list") | Where-Object { $_.id -eq $tabs[$tab] } }
if (-not $t) {
  $browser = New-Object System.Net.WebSockets.ClientWebSocket
  $browser.ConnectAsync([Uri](Invoke-RestMethod "http://127.0.0.1:$port/json/version").webSocketDebuggerUrl, $none).Wait()
  $ask = { param($text, $key)
    $b = [Text.Encoding]::UTF8.GetBytes($text); $browser.SendAsync((New-Object ArraySegment[byte] -ArgumentList @(,$b)), 'Text', $true, $none).Wait()
    $rb = New-Object byte[] 65536; $r = $browser.ReceiveAsync((New-Object ArraySegment[byte] -ArgumentList @(,$rb)), $none).GetAwaiter().GetResult()
    [regex]::Match([Text.Encoding]::UTF8.GetString($rb, 0, $r.Count), '"' + $key + '":"([^"]+)"').Groups[1].Value }
  $context = if ($own) { ',"browserContextId":"' + (& $ask '{"id":1,"method":"Target.createBrowserContext","params":{}}' 'browserContextId') + '"' } else { '' }
  $id = & $ask ('{"id":2,"method":"Target.createTarget","params":{"url":"about:blank","newWindow":true,"width":1280,"height":800' + $context + '}}') 'targetId'
  $browser.Dispose()
  $t = (Invoke-RestMethod "http://127.0.0.1:$port/json/list") | Where-Object { $_.id -eq $id }
  $tabs = Get-Tabs; $tabs[$tab] = $t.id; ($tabs | ConvertTo-Json) | Out-File -Encoding utf8 $map
}

# ---------- talking to it ----------
$ws = New-Object System.Net.WebSockets.ClientWebSocket; $ws.Options.KeepAliveInterval = [TimeSpan]::FromSeconds(20)
$ws.ConnectAsync([Uri]$t.webSocketDebuggerUrl, $none).Wait()
$script:id = 0; $script:first = $true; $script:errs = New-Object System.Collections.ArrayList; $buf = New-Object byte[] 262144
function Receive-Msg {
  $ms = New-Object IO.MemoryStream
  do {
    $task = $ws.ReceiveAsync((New-Object ArraySegment[byte] -ArgumentList @(,$buf)), $none)
    if (-not $task.Wait(45000)) { Write-Output 'TIMEOUT: no answer after 45 s (a promise that never ends?)' | Out-Host; exit 3 }
    $r = $task.Result; $ms.Write($buf, 0, $r.Count)
  } while (-not $r.EndOfMessage)
  [Text.Encoding]::UTF8.GetString($ms.ToArray())
}
function Send-Cdp([string]$method, $params) {
  $script:id++; $my = $script:id
  $text = '{"id":' + $my + ',"method":"' + $method + '","params":' + $(if ($params) { $params | ConvertTo-Json -Depth 8 -Compress } else { '{}' }) + '}'
  $b = [Text.Encoding]::UTF8.GetBytes($text); $ws.SendAsync((New-Object ArraySegment[byte] -ArgumentList @(,$b)), 'Text', $true, $none).Wait()
  while ($true) {
    $m = Receive-Msg; if ($m.StartsWith('{"id":' + $my + ',')) { return $m }
    if ($m.Contains('"Runtime.exceptionThrown"') -or ($m.Contains('"Runtime.consoleAPICalled"') -and $m.Contains('"type":"error"'))) {
      $d = [regex]::Match($m, '"description":"((?:[^"\\]|\\.){0,400})').Groups[1].Value
      if (-not $d) { $d = [regex]::Match($m, '"value":"((?:[^"\\]|\\.){0,300})').Groups[1].Value }
      [void]$script:errs.Add($d)
    }
  }
}
function Set-Size {
  [void](Send-Cdp 'Emulation.setDeviceMetricsOverride' @{ width = $script:w; height = $script:h; deviceScaleFactor = $script:d; mobile = $script:touch })
  [void](Send-Cdp 'Emulation.setTouchEmulationEnabled' @{ enabled = $script:touch; maxTouchPoints = $(if ($script:touch) { 5 } else { 1 }) })
}
function Save-Picture([string]$name) {
  $data = [regex]::Match((Send-Cdp 'Page.captureScreenshot' @{ format = 'png' }), '"data":"([^"]+)"').Groups[1].Value
  $bytes = [Convert]::FromBase64String($data); [IO.File]::WriteAllBytes((Join-Path $shots "$name.png"), $bytes)
  ([BitConverter]::ToString([Security.Cryptography.SHA1]::Create().ComputeHash($bytes)) -replace '-', '').Substring(0, 16).ToLower()
}
[void](Send-Cdp 'Page.enable'); [void](Send-Cdp 'Emulation.setFocusEmulationEnabled' @{ enabled = $true }); [void](Send-Cdp 'Runtime.enable')
$script:w = 740; $script:h = 360; $script:d = 1.5; $script:touch = $false
if (Test-Path $sizeFile) { $p = (Get-Content $sizeFile) -split ' '; $script:w = [int]$p[0]; $script:h = [int]$p[1]; $script:d = [double]::Parse($p[2], $dot); $script:touch = $p[3] -eq 'touch' }
Set-Size

# ---------- the steps ----------
foreach ($line in (Get-Content -Encoding UTF8 $steps)) {
  if (-not $line.Trim() -or $line.StartsWith('#')) { continue }
  $k, $rest = $line -split ' ', 2
  switch ($k) {
    'open' {
      if ($script:first) { $script:errs.Clear(); $script:first = $false }   # (what the page of the last run complained about does not count)
      [void](Send-Cdp 'Page.navigate' @{ url = $rest }); $n = 0
      do { Start-Sleep -Milliseconds 120; $r = Send-Cdp 'Runtime.evaluate' @{ expression = 'document.readyState'; returnByValue = $true } } while (-not $r.Contains('"complete"') -and $n++ -lt 60)
    }
    'size' {
      $p = $rest.Trim() -split ' '; $script:w = [int]$p[0]; $script:h = [int]$p[1]; if ($p.Count -gt 2) { $script:d = [double]::Parse($p[2], $dot) }; $script:touch = $p -contains 'touch'
      "$($script:w) $($script:h) $($script:d.ToString($dot)) $(if ($script:touch) { 'touch' } else { 'mouse' })" | Out-File -Encoding ascii $sizeFile; Set-Size
    }
    { $_ -eq 'js' -or $_ -eq 'file' } {
      $code = if ($k -eq 'file') { [IO.File]::ReadAllText((Join-Path $dir $rest.Trim())) } else { $rest }
      $r = Send-Cdp 'Runtime.evaluate' @{ expression = $code; awaitPromise = $true; returnByValue = $true; replMode = $true; userGesture = $true }
      if ($r.Contains('"exceptionDetails"')) { 'JS ERROR: ' + [regex]::Match($r, '"description":"((?:[^"\\]|\\.){0,500})').Groups[1].Value }
      else {
        $q = [regex]::Match($r, '"type":"string","value":"((?:[^"\\]|\\.)*)"', 'Singleline')
        if ($q.Success) { [regex]::Unescape($q.Groups[1].Value) }
        else { $v = [regex]::Match($r, '"value":(.*?)(,"description".*)?\}\}\}?$', 'Singleline').Groups[1].Value; if ($v) { $v } else { '(no value)' } }
      }
    }
    'wait' { Start-Sleep -Milliseconds ([int]$rest) }
    'mouse' {
      $p = $rest.Trim() -split ' '; $b = if ($p.Count -gt 3) { $p[3] } else { 'left' }; $type = @{ down = 'mousePressed'; up = 'mouseReleased'; move = 'mouseMoved' }[$p[0]]
      [void](Send-Cdp 'Input.dispatchMouseEvent' @{ type = $type; x = [double]$p[1]; y = [double]$p[2]; button = $(if ($p[0] -eq 'move') { 'none' } else { $b }); clickCount = 1 })
    }
    'key' {
      $p = $rest.Trim() -split ' '; $vk = $(if ($p.Count -gt 1) { [int]$p[1] } else { 0 })
      foreach ($type in 'rawKeyDown', 'keyUp') { [void](Send-Cdp 'Input.dispatchKeyEvent' @{ type = $type; code = $p[0]; key = $p[0]; windowsVirtualKeyCode = $vk }) }
    }
    'shot' { [void](Save-Picture $rest.Trim()); "shot $($rest.Trim())" }
    'pic' { "pic $($rest.Trim()) $(Save-Picture $rest.Trim())" }
    'errors' { "errors: $($script:errs.Count) $(($script:errs | Select-Object -Unique -First 6) -join ' | ')" }
    default { "unknown step: $line" }
  }
}
if ($script:errs.Count) { "page errors: $($script:errs.Count) $(($script:errs | Select-Object -Unique -First 6) -join ' | ')" }
$ws.CloseAsync('NormalClosure', '', $none).Wait()
