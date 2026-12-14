"""One-command launcher for the Quiz Master Python backend + frontend."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import uvicorn

ROOT_DIR = Path(__file__).resolve().parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))


def main() -> None:
    """Start the Uvicorn server for Quiz Master."""
    raw_port = os.environ.get("QUIZ_MASTER_PORT") or os.environ.get("PORT") or "8000"
    default_host = "0.0.0.0" if os.environ.get("PORT") else "127.0.0.1"
    host = os.environ.get("QUIZ_MASTER_HOST", default_host)
    port = int(raw_port)
    print(f"Starting Quiz Master at http://{host}:{port}")
    uvicorn.run("backend.main:app", host=host, port=port, reload=False)


if __name__ == "__main__":
    main()
