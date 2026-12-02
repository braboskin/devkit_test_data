"""Реальный smoke device flow: uvicorn + worker.py --login + approve + claim."""

from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import httpx
from cryptography.fernet import Fernet

ROOT = Path(__file__).resolve().parents[1] / "repo" / "atlas"
PYTHON = ROOT / ".venv" / "Scripts" / "python.exe"
PORT = 8765
BASE = f"http://127.0.0.1:{PORT}"


def wait_health(timeout: float = 30.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            response = httpx.get(f"{BASE}/health", timeout=1.0)
            if response.status_code == 200:
                return
        except httpx.HTTPError:
            pass
        time.sleep(0.2)
    raise RuntimeError("server did not start")


def main() -> int:
    with tempfile.TemporaryDirectory(
        prefix="atlas-pair-smoke-", ignore_cleanup_errors=True
    ) as tmp:
        tmp_path = Path(tmp)
        db_url = f"sqlite:///{(tmp_path / 'atlas.db').as_posix()}"
        storage = tmp_path / "storage"
        storage.mkdir()
        token_file = tmp_path / "worker.token"
        worker_log = tmp_path / "worker-login.log"

        # Схема и пользователь — тем же кодом, что и приложение.
        sys.path.insert(0, str(ROOT))
        from app.backend.core.db import Base
        from app.backend.core.security import hash_password
        from app.backend.main import create_app
        from app.backend.models import User

        app = create_app(db_url)
        Base.metadata.create_all(app.state.engine)
        with app.state.SessionLocal() as db:
            db.add(
                User(
                    username="smoke",
                    password_hash=hash_password("smoke-pass"),
                )
            )
            db.commit()
        app.state.engine.dispose()

        env = {
            **os.environ,
            "ATLAS_DB_URL": db_url,
            "ATLAS_STORAGE_DIR": str(storage),
            "ATLAS_EMBEDDINGS": "fake",
            "ATLAS_QDRANT_URL": ":memory:",
            "ATLAS_FERNET_KEY": Fernet.generate_key().decode("ascii"),
            "PYTHONIOENCODING": "utf-8",
        }
        server = subprocess.Popen(
            [
                str(PYTHON),
                "-m",
                "uvicorn",
                "app.backend.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(PORT),
            ],
            cwd=ROOT,
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        worker = None
        try:
            wait_health()
            login = httpx.post(
                f"{BASE}/api/auth/login",
                json={"username": "smoke", "password": "smoke-pass"},
            )
            assert login.status_code == 200, login.text

            worker_env = {
                **env,
                "ATLAS_BASE_URL": BASE,
                "ATLAS_WORKER_TOKEN_FILE": str(token_file),
            }
            worker_env.pop("ATLAS_WORKER_TOKEN", None)
            with worker_log.open("w", encoding="utf-8") as log:
                worker = subprocess.Popen(
                    [
                        str(PYTHON),
                        "scripts/worker.py",
                        "--login",
                    ],
                    cwd=ROOT,
                    env=worker_env,
                    stdout=log,
                    stderr=subprocess.STDOUT,
                )
                code = None
                deadline = time.time() + 30
                while time.time() < deadline:
                    text = worker_log.read_text(encoding="utf-8", errors="replace")
                    match = re.search(r"\b([A-Z2-9]{4}-[A-Z2-9]{4})\b", text)
                    if match:
                        code = match.group(1)
                        break
                    time.sleep(0.2)
                assert code is not None, worker_log.read_text(
                    encoding="utf-8", errors="replace"
                )
                print(f"user_code={code}")

                # httpx не шарит cookie между клиентами: логин тем же клиентом.
                client = httpx.Client()
                logged = client.post(
                    f"{BASE}/api/auth/login",
                    json={"username": "smoke", "password": "smoke-pass"},
                )
                assert logged.status_code == 200, logged.text
                info_response = client.get(
                    f"{BASE}/api/settings/worker-pair/{code}"
                )
                assert info_response.status_code == 200, info_response.text
                print("pair_info=", info_response.json())
                approved = client.post(f"{BASE}/api/settings/worker-pair/{code}")
                assert approved.status_code == 204, approved.text
                print("approved=204")

                assert worker.wait(timeout=30) == 0, "worker --login failed"
                print("worker_login=0")

            assert token_file.is_file(), "token file not saved"
            token = token_file.read_text(encoding="utf-8").strip()
            assert token, "empty token file"
            assert token not in worker_log.read_text(encoding="utf-8"), (
                "raw token leaked to worker log"
            )
            configured = client.get(f"{BASE}/api/settings/worker-token")
            assert configured.status_code == 200, configured.text
            assert configured.json()["configured"] is True, configured.json()
            print("configured=true")

            claim = subprocess.run(
                [str(PYTHON), "scripts/worker.py", "--once"],
                cwd=ROOT,
                env=worker_env,
                capture_output=True,
                text=True,
                timeout=60,
            )
            assert claim.returncode == 0, claim.stderr
            print("worker_once=0 (empty queue)")
            return 0
        finally:
            if worker is not None and worker.poll() is None:
                worker.kill()
            server.terminate()
            try:
                server.wait(timeout=10)
            except subprocess.TimeoutExpired:
                server.kill()


if __name__ == "__main__":
    raise SystemExit(main())
