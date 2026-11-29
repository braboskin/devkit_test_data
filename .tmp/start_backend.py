import json
import subprocess
from pathlib import Path

root = Path(r"X:/devkit_projects/projects/atlas")
repo = root / "repo" / "atlas"
env = json.loads((root / ".tmp" / "backend_env.json").read_text(encoding="utf-8"))
out = (root / ".tmp" / "stand" / "server.out.log").open("ab")
err = (root / ".tmp" / "stand" / "server.err.log").open("ab")
python = repo / ".venv" / "Scripts" / "python.exe"
proc = subprocess.Popen(
    [
        str(python),
        "-m",
        "uvicorn",
        "app.backend.main:app",
        "--host",
        "127.0.0.1",
        "--port",
        "8000",
    ],
    cwd=str(repo),
    env=env,
    stdout=out,
    stderr=err,
    creationflags=0x00000008 | 0x00000200,
)
print(proc.pid)
