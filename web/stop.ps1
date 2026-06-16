<#
.SYNOPSIS
    Stoppt den SkyCast Dev-Server (Frontend) und optional das Spring-Boot-Backend.

.DESCRIPTION
    Sucht den Prozess, der auf dem jeweiligen Port lauscht, und beendet ihn.
    Es wird ueber den Port gesucht, daher unabhaengig davon, ob der Server im
    Vorder- oder Hintergrund gestartet wurde. Am Ende werden beide Ports
    (Frontend + Backend) mit ihrem Ergebnis angezeigt.

.PARAMETER Port
    Frontend-Port. Standard: 3333.

.PARAMETER BackendPort
    Backend-Port. Standard: 8080.

.PARAMETER Backend
    Stoppt zusaetzlich das Spring-Boot-Backend auf BackendPort.

.EXAMPLE
    .\stop.ps1

.EXAMPLE
    .\stop.ps1 -Backend
#>
[CmdletBinding()]
param(
    [int]$Port = 3333,
    [int]$BackendPort = 8080,
    [switch]$Backend
)

$ErrorActionPreference = "Stop"
$web = $PSScriptRoot

function Stop-Port([int]$p, [string]$label) {
    $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
    if (-not $conns) {
        Write-Host ("  {0,-9} Port {1,-5} : nichts aktiv" -f $label, $p) -ForegroundColor Yellow
        return
    }
    $conns | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
        $pr = Get-Process -Id $_ -ErrorAction SilentlyContinue
        Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
        $name = if ($pr) { " / $($pr.ProcessName)" } else { "" }
        Write-Host ("  {0,-9} Port {1,-5} : beendet PID {2}{3}" -f $label, $p, $_, $name) -ForegroundColor Green
    }
}

Write-Host "Stoppe SkyCast..." -ForegroundColor Cyan
Stop-Port $Port "Frontend"
if ($Backend) {
    Stop-Port $BackendPort "Backend"
} else {
    Write-Host ("  {0,-9} Port {1,-5} : uebersprungen (mit -Backend stoppen)" -f "Backend", $BackendPort) -ForegroundColor DarkGray
}

# PID-Dateien aufraeumen
foreach ($f in @(".dev-server.pid", ".backend-server.pid")) {
    $pf = Join-Path $web $f
    if (Test-Path $pf) { Remove-Item $pf -Force -ErrorAction SilentlyContinue }
}

Write-Host "Fertig." -ForegroundColor Green
