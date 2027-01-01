# serve.ps1: a small web server for the test pages.   powershell -ExecutionPolicy Bypass -File tests/serve.ps1 [-root FOLDER] [-port 8765]
# It shows the files of one folder (tests/www) on this computer only, and tells the browser to keep nothing.
param([string]$root = (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'www'), [int]$port = 8765)
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json'; '.png' = 'image/png'; '.txt' = 'text/plain; charset=utf-8' }
$root = [IO.Path]::GetFullPath($root).TrimEnd('\') + '\'
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "serving $root on http://localhost:$port/ (Ctrl+C ends it)"
while ($listener.IsListening) {
  try {
    $c = $listener.GetContext()
    $path = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
    if ($path -eq '' -or $path.EndsWith('/')) { $path += 'index.html' }
    $file = [IO.Path]::GetFullPath((Join-Path $root $path))
    $c.Response.Headers.Add('Cache-Control', 'no-store')
    if ($file.StartsWith($root) -and (Test-Path -LiteralPath $file -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($file)
      $type = $types[[IO.Path]::GetExtension($file).ToLower()]; if (-not $type) { $type = 'application/octet-stream' }
      $c.Response.ContentType = $type
      $c.Response.ContentLength64 = $bytes.Length
      $c.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $c.Response.StatusCode = 404 }
    $c.Response.Close()
  } catch { }   # a browser that hangs up in the middle is no reason to stop
}
