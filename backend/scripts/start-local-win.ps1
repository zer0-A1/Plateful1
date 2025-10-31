# Requires: PowerShell (Run as Administrator for service control)
# Usage:
#   1) Optional: Copy env template to .env
#      Copy-Item -Path "$PSScriptRoot\.env.local.win.template" -Destination "$PSScriptRoot\..\.env" -Force
#   2) Run this script from backend/scripts or call with full path.

param(
    [switch] $SkipSeed
)

$ErrorActionPreference = 'Stop'

function Write-Info($msg) { Write-Host "[INFO] $msg" -ForegroundColor Cyan }
function Write-Ok($msg) { Write-Host "[ OK ] $msg" -ForegroundColor Green }
function Write-Warn($msg) { Write-Host "[WARN] $msg" -ForegroundColor Yellow }
function Write-Err($msg) { Write-Host "[ERR ] $msg" -ForegroundColor Red }

# Move to backend root
$backendRoot = Join-Path $PSScriptRoot ".."
Set-Location $backendRoot

# 1) Ensure MongoDB Windows service is running
try {
    Write-Info "Starting MongoDB Windows service if not running..."
    $svc = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue
    if ($null -eq $svc) {
        Write-Warn "MongoDB service not found. Please install MongoDB Community Server and try again."
        throw "MongoDB service missing"
    }
    if ($svc.Status -ne 'Running') {
        Start-Service -Name "MongoDB"
        $svc.WaitForStatus('Running','00:00:15') | Out-Null
        Write-Ok "MongoDB service is running."
    } else {
        Write-Ok "MongoDB service already running."
    }
} catch {
    Write-Err $_
    exit 1
}

# 2) Install node dependencies
try {
    Write-Info "Installing npm dependencies..."
    npm install --loglevel=error
    Write-Ok "Dependencies installed."
} catch {
    Write-Err "npm install failed: $_"
    exit 1
}

# 3) Seed database (unless skipped)
if (-not $SkipSeed) {
    try {
        Write-Info "Seeding MongoDB (plateful)..."
        npm run seed
        Write-Ok "Seed complete."
    } catch {
        Write-Err "Seeding failed: $_"
        exit 1
    }
} else {
    Write-Warn "Skipping seed per flag."
}

# 4) Start backend in dev mode
try {
    Write-Info "Starting backend (npm run dev)..."
    npm run dev
} catch {
    Write-Err "Backend failed to start: $_"
    exit 1
}
