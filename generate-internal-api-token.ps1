[CmdletBinding()]
param(
    [string]$EnvFile,
    [switch]$ShowToken
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($EnvFile)) {
    $scriptDirectory = Split-Path -Parent $MyInvocation.MyCommand.Path
    $EnvFile = Join-Path $scriptDirectory ".env"
}

$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try {
    $rng.GetBytes($bytes)
}
finally {
    $rng.Dispose()
}

$token = ([BitConverter]::ToString($bytes)).Replace("-", "").ToLowerInvariant()
if ($token.Length -ne 64) {
    throw "The generated token does not contain exactly 64 hexadecimal characters."
}

$entry = "SKYCAST_INTERNAL_API_TOKEN=$token"
$utf8WithoutBom = New-Object System.Text.UTF8Encoding($false)

if (Test-Path -LiteralPath $EnvFile) {
    $content = [System.IO.File]::ReadAllText($EnvFile)
    if ($content -match "(?m)^SKYCAST_INTERNAL_API_TOKEN=.*$") {
        $content = [System.Text.RegularExpressions.Regex]::Replace(
            $content,
            "(?m)^SKYCAST_INTERNAL_API_TOKEN=.*$",
            $entry
        )
    }
    else {
        if ($content.Length -gt 0 -and [int]$content[$content.Length - 1] -ne 10) {
            $content += [Environment]::NewLine
        }
        $content += $entry + [Environment]::NewLine
    }
}
else {
    $content = $entry + [Environment]::NewLine
}

[System.IO.File]::WriteAllText($EnvFile, $content, $utf8WithoutBom)
$env:SKYCAST_INTERNAL_API_TOKEN = $token

Write-Host "SKYCAST_INTERNAL_API_TOKEN was generated and saved to $EnvFile."
Write-Host "The token contains $($token.Length) hexadecimal characters."

if ($ShowToken) {
    Write-Output $token
}
