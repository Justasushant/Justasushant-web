$ErrorActionPreference = 'Stop'
$outputDir = Join-Path $PSScriptRoot 'bin'
New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
dotnet build (Join-Path $PSScriptRoot 'SushantActivity.csproj') --configuration Release --output $outputDir --verbosity quiet
if ($LASTEXITCODE -ne 0) { throw 'Tracker compilation failed.' }
Write-Output 'Tracker compiled.'
