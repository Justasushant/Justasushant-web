param([string]$KeyFile = (Join-Path $PSScriptRoot '../../.spotify-key.local'))
$ErrorActionPreference='Stop'
$destination = Join-Path $env:LOCALAPPDATA 'SushantSpotifyBridge'
New-Item -ItemType Directory -Path $destination -Force | Out-Null
foreach ($file in @('manifest.json','reader.js','content.js','background.js','popup.html','popup.js')) { Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination (Join-Path $destination $file) -Force }
$secret = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $KeyFile)).Trim()
if ($secret -notmatch '^[a-f0-9]{64}$') { throw 'Expected a 32-byte hex key.' }
[IO.File]::WriteAllText((Join-Path $destination 'config.js'), "export const key = '$secret'`n")
Write-Output "Extension prepared at $destination. Load unpacked in Chrome, then refresh Spotify. Keep this local folder private."
