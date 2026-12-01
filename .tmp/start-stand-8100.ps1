$ErrorActionPreference = 'Stop'
$Root = 'X:\devkit_projects\projects\atlas'
$Repo = Join-Path $Root 'worktrees\T-2F26B959'
$Python = Join-Path $Root 'repo\atlas\.venv\Scripts\python.exe'
$EnvFile = Join-Path $Root '.secrets\atlas.env'
$KeyFile = Join-Path $Root '.secrets\atlas-fernet.key'
$Port = 8100
$BaseUrl = "http://127.0.0.1:$Port"

if (Test-Path $EnvFile) {
    foreach ($line in Get-Content $EnvFile) {
        if ($line -match '^\s*#' -or $line -match '^\s*$') { continue }
        if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$') {
            $name = $Matches[1]; $value = $Matches[2].Trim()
            if ($value) { [Environment]::SetEnvironmentVariable($name, $value, 'Process') }
        }
    }
}

if (-not $env:ATLAS_DB_URL) {
    $db = Join-Path $Root '.secrets\atlas.db'
    $env:ATLAS_DB_URL = 'sqlite:///' + (($db -replace '\\', '/'))
}
if (-not $env:ATLAS_STORAGE_DIR) { $env:ATLAS_STORAGE_DIR = Join-Path $Root '.secrets\atlas-storage' }
if (-not $env:ATLAS_EMBEDDINGS) { $env:ATLAS_EMBEDDINGS = 'fake' }
if (-not $env:ATLAS_QDRANT_URL) { $env:ATLAS_QDRANT_URL = ':memory:' }
if (-not $env:ATLAS_MAX_UPLOAD_MB) { $env:ATLAS_MAX_UPLOAD_MB = '100' }
if (-not $env:ATLAS_WORKER_LEASE_MINUTES) { $env:ATLAS_WORKER_LEASE_MINUTES = '30' }
if (-not $env:ATLAS_WORKER_HEARTBEAT_SECONDS) { $env:ATLAS_WORKER_HEARTBEAT_SECONDS = '60' }
$env:ATLAS_FERNET_KEY = (Get-Content $KeyFile -Raw).Trim()
$env:ATLAS_BASE_URL = $BaseUrl
$env:PYTHONIOENCODING = 'utf-8'

Set-Location $Repo
& $Python -m uvicorn app.backend.main:app --host 127.0.0.1 --port $Port
