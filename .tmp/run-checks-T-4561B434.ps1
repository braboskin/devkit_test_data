$ErrorActionPreference = 'Continue'
$root = 'X:\devkit_projects\projects\atlas'
$app = Join-Path $root 'repo\atlas'
$web = Join-Path $app 'web'
$outDir = Join-Path $root '.tmp\checks-T-4561B434'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$failed = @()
$results = @()

$checks = @(
  [pscustomobject]@{ name = 'web-build'; cwd = $web; command = 'npm run build' },
  [pscustomobject]@{ name = 'typecheck-web'; cwd = $web; command = 'npx tsc --noEmit' },
  [pscustomobject]@{ name = 'lint-web'; cwd = $web; command = 'npx eslint .' },
  [pscustomobject]@{ name = 'arch-web'; cwd = $web; command = 'npx steiger ./src' },
  [pscustomobject]@{ name = 'e2e'; cwd = $web; command = 'npx playwright install chromium && npx playwright test --grep-invert "axe:"' },
  [pscustomobject]@{ name = 'a11y'; cwd = $web; command = 'npx playwright test a11y.spec.ts' },
  [pscustomobject]@{ name = 'unit-tests'; cwd = $app; command = '.venv\Scripts\python.exe -m unittest discover -s tests' },
  [pscustomobject]@{ name = 'lint-python'; cwd = $app; command = '.venv\Scripts\python.exe -m ruff check . && .venv\Scripts\python.exe -m ruff format --check .' },
  [pscustomobject]@{ name = 'typecheck-python'; cwd = $app; command = '.venv\Scripts\python.exe -m mypy' },
  [pscustomobject]@{ name = 'arch-python'; cwd = $app; command = '.venv\Scripts\python.exe -m unittest tests.test_architecture' },
  [pscustomobject]@{ name = 'format-web'; cwd = $web; command = 'npx prettier --check .' },
  [pscustomobject]@{ name = 'schema-check'; cwd = $app; command = 'powershell -NoProfile -ExecutionPolicy Bypass -Command "$o = (& .\scripts\validate-schema.ps1) 2>&1 | Out-String; Write-Host $o; if ($o -match ''ERROR:'') { exit 1 }"' }
)

foreach ($check in $checks) {
  $log = Join-Path $outDir ($check.name + '.log')
  Write-Host ("=== {0} ===" -f $check.name)
  $started = Get-Date
  Push-Location $check.cwd
  try {
    cmd /c $check.command *> $log
    $code = $LASTEXITCODE
  } catch {
    $code = 1
    ($_ | Out-String) | Add-Content -Path $log
  } finally {
    Pop-Location
  }
  $duration = [int]((Get-Date) - $started).TotalMilliseconds
  $tail = ''
  if (Test-Path $log) {
    $tail = (Get-Content $log -Tail 40 -ErrorAction SilentlyContinue) -join "`n"
  }
  if ($tail.Length -gt 12000) { $tail = $tail.Substring($tail.Length - 12000) }
  $status = if ($code -eq 0) { 'passed' } else { 'failed' }
  $results += [pscustomobject]@{ name = $check.name; status = $status; exit = $code; durationMs = $duration; log = $log }
  if ($code -ne 0) { $failed += $check.name }
  & devkit task check T-4561B434 --name $check.name --status $status --output $tail 2>&1 | Write-Host
  Write-Host ("{0}: exit={1} status={2} duration={3}ms" -f $check.name, $code, $status, $duration)
}

Write-Host '=== SUMMARY ==='
$results | ForEach-Object { Write-Host ("{0}: {1} (exit {2}, {3} ms)" -f $_.name, $_.status, $_.exit, $_.durationMs) }
Write-Host ('FAILED: ' + ($(if ($failed.Count) { $failed -join ', ' } else { 'none' })))
if ($failed.Count) { exit 1 }
