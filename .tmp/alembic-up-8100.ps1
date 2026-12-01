$ErrorActionPreference = 'Stop'
$Root = 'X:\devkit_projects\projects\atlas'
$Repo = Join-Path $Root 'worktrees\T-2F26B959'
$Python = Join-Path $Root 'repo\atlas\.venv\Scripts\python.exe'
$EnvFile = Join-Path $Root '.secrets\atlas.env'
$KeyFile = Join-Path $Root '.secrets\atlas-fernet.key'

if (Test-Path $EnvFile) {
    foreach ($line in Get-Content $EnvFile) {
        if ($line -match '^\s*#' -or $line -match '^\s*$') { continue }
        if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$') {
            $name = $Matches[1]; $value = $Matches[2].Trim()
            if ($value) { [Environment]::SetEnvironmentVariable($name, $value, 'Process') }
        }
    }
}
$db = Join-Path $Root '.secrets\atlas.db'
$env:ATLAS_DB_URL = 'sqlite:///' + (($db -replace '\\', '/'))
$env:ATLAS_FERNET_KEY = (Get-Content $KeyFile -Raw).Trim()
$env:PYTHONIOENCODING = 'utf-8'

Set-Location $Repo
& $Python -m alembic upgrade head
