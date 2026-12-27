# Installs Horizon on a real Windows and tries what only Windows can show (windows.yml). Use: on-windows.ps1 <the installer>
param([Parameter(Mandatory)][string]$Setup)
$ErrorActionPreference = 'Stop'
$Setup = (Resolve-Path $Setup).Path; $dir = "$env:LOCALAPPDATA\Programs\Horizon Browser"; $exe = "$dir\Horizon Browser.exe"; $data = "$env:APPDATA\Horizon Browser"
function Fail($why) { Write-Host "::error::$why"; exit 1 }
function Main { Get-CimInstance Win32_Process -Filter "Name='Horizon Browser.exe'" | Where-Object { $_.CommandLine -notmatch '--type=' } }
function Picture($name) { try { Add-Type -AssemblyName System.Windows.Forms, System.Drawing; $s = [Windows.Forms.Screen]::PrimaryScreen.Bounds; $b = New-Object Drawing.Bitmap $s.Width, $s.Height; [Drawing.Graphics]::FromImage($b).CopyFromScreen(0, 0, 0, 0, $b.Size); $b.Save("$PWD\$name.png") } catch { Write-Host "no picture: $_" } }
function Install([string[]]$more) { $p = Start-Process $Setup -ArgumentList (@('/S') + $more) -Wait -PassThru; if ($p.ExitCode) { Fail "The installer ended with $($p.ExitCode)" } }

Install
if (!(Test-Path $exe)) { Fail 'Horizon is not where it should be' }
(Get-Item $exe).VersionInfo | Format-List ProductName, FileVersion, CompanyName
if (!(Test-Path "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Horizon Browser.lnk")) { Fail 'It is not in the Start menu' }

$bad = Start-Process $exe -ArgumentList '--remote-debugging-port=9333' -PassThru; Start-Sleep 8
if (!$bad.HasExited) { Fail 'It started with a debugging option' }

Start-Process $exe; Start-Sleep 25; Picture 'app'
if (@(Main).Count -ne 1) { Fail "Horizon did not stay open ($(@(Main).Count))" }
if (!(Test-Path $data)) { Fail 'It has no data folder' }

# Talio's website opens Horizon with this address (links.js). The Horizon that is open takes it; no second one stays
Start-Process 'taliohorizon://open?u=https%3A%2F%2Ftalioenterprisesuite.cloud%2F'; Start-Sleep 10; Picture 'link'
if (@(Main).Count -ne 1) { Fail "After a link there are $(@(Main).Count) Horizons" }

# An update waits until Horizon has closed, puts the new version in place and opens it again
$id = (Main).ProcessId; Set-Content "$dir\old-marker" 'x'
$update = Start-Process $Setup -ArgumentList '/S', "/PID=$id", '/RUN' -PassThru; Start-Sleep 5
if ($update.HasExited) { Fail 'The update did not wait' }
Get-Process 'Horizon Browser' | Stop-Process -Force; $update.WaitForExit(180000) | Out-Null; Start-Sleep 20; Picture 'updated'
if ($update.ExitCode) { Fail "The update ended with $($update.ExitCode)" }
if (Test-Path "$dir\old-marker") { Fail 'The old version is still there' }
if (@(Main).Count -ne 1) { Fail 'It did not open again after the update' }
$left = @("$dir.old", "$dir.new") | Where-Object { Test-Path $_ } # by name: for Windows 'Horizon Browser.*' is also the folder itself
if ($left) { $left | ForEach-Object { Get-ChildItem $_ -Recurse -File | Select-Object -First 20 -ExpandProperty FullName }; Fail "The update left something behind: $left" }

Get-Process 'Horizon Browser' | Stop-Process -Force; Start-Sleep 3
Start-Process "$dir\Uninstall Horizon Browser.exe" -ArgumentList '/S' -Wait
for ($i = 0; $i -lt 60 -and (Test-Path $dir); $i++) { Start-Sleep 1 }
if (Test-Path $dir) { Fail 'It was not removed' }
if (Test-Path 'HKCU:\Software\Classes\taliohorizon') { Fail 'Its link is still registered' }
Write-Host 'Installed, opened, updated and removed.'
