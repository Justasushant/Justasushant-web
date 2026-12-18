$ErrorActionPreference = 'Stop'
Get-Process SushantActivity -ErrorAction SilentlyContinue | Stop-Process
Remove-ItemProperty -Path 'HKCU:/Software/Microsoft/Windows/CurrentVersion/Run' -Name 'SushantActivity' -ErrorAction SilentlyContinue
$shortcut=Join-Path ([Environment]::GetFolderPath('Programs')) 'Sushant Inbox.lnk'
if(Test-Path -LiteralPath $shortcut){Remove-Item -LiteralPath $shortcut}
$installDir = [IO.Path]::GetFullPath((Join-Path $env:LOCALAPPDATA 'SushantActivity'))
if ($installDir -ne [IO.Path]::GetFullPath("$env:LOCALAPPDATA/SushantActivity")) { throw 'Unexpected install path.' }
if (Test-Path -LiteralPath $installDir) { Remove-Item -LiteralPath $installDir -Recurse -Force }
Write-Output 'Uninstalled. The website expires to Offline within 90 seconds plus polling delay.'
