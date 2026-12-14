"""One V/SWI session per context, synchronous and ordered. Python 3.10+."""
import json
from pathlib import Path
import subprocess
from threading import Lock
from typing import Literal

Mode = Literal["canonical", "context", "strict", "global"]
CLI = Path(__file__).resolve().parents[1] / "bin" / "v.mjs"


class VLogic:
    def __init__(self, node: str = "node") -> None:
        self._lock = Lock()
        self._child = subprocess.Popen(
            [node, str(CLI), "logic"], stdin=subprocess.PIPE,
            stdout=subprocess.PIPE, text=True, encoding="utf-8",
        )

    def analyze(self, text: str, mode: Mode = "context",
                pairs: tuple[tuple[str, str], ...] = ()) -> dict:
        payload = json.dumps(dict(text=text, mode=mode, pairs=pairs),
                             ensure_ascii=False)
        if len(payload.encode("utf-8")) > 5 * 1024 * 1024:
            raise ValueError("E_LIMIT")
        with self._lock:
            if self._child.poll() is not None or self._child.stdin.closed:
                raise RuntimeError("E_PROLOG · Đã đóng phiên")
            self._child.stdin.write(payload + "\n")
            self._child.stdin.flush()
            line = self._child.stdout.readline()
        if not line:
            raise RuntimeError("E_PROLOG · Mất kết nối")
        reply = json.loads(line)
        if "error" in reply:
            raise ValueError(reply["error"])
        if reply.get("version") != 1:
            raise RuntimeError("E_PROTOCOL")
        return reply

    def close(self) -> None:
        with self._lock:
            self._child.stdin.close()
            try:
                self._child.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self._child.kill()
                self._child.wait()
            self._child.stdout.close()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.close()
