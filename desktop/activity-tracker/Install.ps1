param([string]$KeyFile = (Join-Path $PSScriptRoot '../../.activity-key.local'), [switch]$NoStart)
$ErrorActionPreference = 'Stop'
& "$PSScriptRoot/Build.ps1"
$installDir = Join-Path $env:LOCALAPPDATA 'SushantActivity'
if (Get-Process SushantActivity -ErrorAction SilentlyContinue) { throw 'Quit the activity tracker from its tray menu before updating.' }
New-Item -ItemType Directory -Force -Path $installDir | Out-Null
Get-ChildItem -LiteralPath "$PSScriptRoot/bin" | Copy-Item -Destination $installDir -Recurse -Force
Add-Type -AssemblyName System.Security
$secret = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $KeyFile)).Trim()
if ($secret.Length -lt 32) { throw 'Write key must have at least 32 characters.' }
$protected = [Security.Cryptography.ProtectedData]::Protect([Text.Encoding]::UTF8.GetBytes($secret), $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)
@{ endpoint='https://sushant.coneiz.com/api/activity'; protectedToken=[Convert]::ToBase64String($protected) } | ConvertTo-Json | Set-Content -LiteralPath "$installDir/config.json"
New-Item -Path 'HKCU:/Software/Microsoft/Windows/CurrentVersion/Run' -Force | Out-Null
Set-ItemProperty -Path 'HKCU:/Software/Microsoft/Windows/CurrentVersion/Run' -Name 'SushantActivity' -Value "`"$installDir/SushantActivity.exe`" --background"
$shell=New-Object -ComObject WScript.Shell
$shortcut=$shell.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Programs')) 'Sushant Inbox.lnk'))
$shortcut.TargetPath=Join-Path $installDir 'SushantActivity.exe'
$shortcut.Arguments='--inbox'
$shortcut.WorkingDirectory=$installDir
$shortcut.IconLocation="$installDir/SushantActivity.exe,0"
$shortcut.Description='Direct messages from your portfolio'
$shortcut.Save()
if (!$NoStart) { Start-Process -FilePath "$installDir/SushantActivity.exe" -WindowStyle Hidden }
Write-Output 'Tracker installed; Start with Windows enabled. Controls are in the tray menu.'
