# compare.ps1 -list FILE    each line of FILE: name|old.png|new.png    prints for every pair how many pixels differ, and by how much at most (0 .. 255)
param([string]$list)
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
public static class Pixels { public static string Compare(byte[] a, byte[] b) { int n = 0, strong = 0, most = 0; for (int i = 0; i < a.Length; i += 4) {
  int d = System.Math.Max(System.Math.Abs(a[i] - b[i]), System.Math.Max(System.Math.Abs(a[i + 1] - b[i + 1]), System.Math.Abs(a[i + 2] - b[i + 2]))); if (d > 0) n++; if (d > 24) strong++; if (d > most) most = d; }
  return n + " " + strong + " " + most + " " + a.Length / 4; } }
'@
function Read-Pixels([string]$file) {
  $b = [Drawing.Bitmap]::FromFile($file); $r = New-Object Drawing.Rectangle 0, 0, $b.Width, $b.Height
  $d = $b.LockBits($r, 'ReadOnly', [Drawing.Imaging.PixelFormat]::Format32bppArgb); $p = New-Object byte[] ($b.Width * $b.Height * 4)
  [Runtime.InteropServices.Marshal]::Copy($d.Scan0, $p, 0, $p.Length); $b.UnlockBits($d); $b.Dispose(); , $p
}
foreach ($line in (Get-Content -Encoding UTF8 $list)) {
  $name, $old, $new = $line -split '\|'; if (-not $new) { continue }
  $x = Read-Pixels $old; $y = Read-Pixels $new
  if ($x.Length -ne $y.Length) { "$name size" } else { "$name " + [Pixels]::Compare($x, $y) }
}
