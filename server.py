"""Local 3D server for Fanren 3D Cultivation Sanctuary.

Run:
    python server.py
Open http://127.0.0.1:8788 in your browser.
"""

from __future__ import annotations

import argparse
import json
import mimetypes
import sys
import threading
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict

ROOT = Path(__file__).resolve().parent
WEB_DIR = ROOT / "web"
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.characters import REALMS, TREASURES, characters_as_dicts, realm_for_level
from src.engine import (
    create_initial_state,
    load_state,
    perform_action,
    run_cultivate_tick,
    save_state,
    select_character,
    xp_for_level,
)
from src.readme_gen import write_readme

LOCK = threading.Lock()

mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("application/javascript", ".mjs")
mimetypes.add_type("model/gltf-binary", ".glb")
mimetypes.add_type("model/gltf+json", ".gltf")


def build_payload(
    state: Dict[str, Any],
    message: str = "",
    events: list | None = None,
    fx: str = "none",
    ok: bool = True,
) -> Dict[str, Any]:
    active_id = state["active_character"]
    prog = state["characters"][active_id]
    realm = realm_for_level(prog["level"])
    return {
        "ok": ok,
        "message": message,
        "events": events or [],
        "fx": fx,
        "state": state,
        "active_realm": realm,
        "active_xp_max": xp_for_level(prog["level"]),
        "characters": characters_as_dicts(),
        "realms": REALMS,
        "treasures": TREASURES,
    }


def persist(state: Dict[str, Any]) -> None:
    save_state(state)
    write_readme(state)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        return

    def _send_json(self, obj: Dict[str, Any], status: int = HTTPStatus.OK) -> None:
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self) -> Dict[str, Any]:
        n = int(self.headers.get("Content-Length", "0") or "0")
        if n <= 0:
            return {}
        return json.loads(self.rfile.read(n).decode("utf-8"))

    def do_GET(self) -> None:
        clean_path = self.path.split("?", 1)[0]

        if clean_path == "/api/state":
            with LOCK:
                st = load_state()
                payload = build_payload(st)
            self._send_json(payload)
            return

        rel = "index.html" if clean_path in ("/", "") else clean_path.lstrip("/")
        file_path = (WEB_DIR / rel).resolve()
        if not str(file_path).startswith(str(WEB_DIR.resolve())) or not file_path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        mime, _ = mimetypes.guess_type(str(file_path))
        data = file_path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self) -> None:
        body = self._read_json()
        clean_path = self.path.split("?", 1)[0]

        if clean_path == "/api/select":
            with LOCK:
                st = load_state()
                res = select_character(st, str(body.get("character", "")))
                persist(st)
                payload = build_payload(st, res["message"], res.get("events"), res.get("fx", "summon"), res["ok"])
            self._send_json(payload)
            return

        if clean_path == "/api/action":
            with LOCK:
                st = load_state()
                res = perform_action(st, str(body.get("action", "")), actor=str(body.get("actor", "大哥")))
                persist(st)
                payload = build_payload(st, res["message"], res.get("events"), res.get("fx", "aura"), res["ok"])
            self._send_json(payload)
            return

        if clean_path == "/api/tick":
            hours = max(1, min(96, int(body.get("hours", 4))))
            with LOCK:
                st = load_state()
                res = run_cultivate_tick(st, hours=hours)
                persist(st)
                payload = build_payload(st, res["message"], res.get("events"), res.get("fx", "meditate"), res["ok"])
            self._send_json(payload)
            return

        if clean_path == "/api/theme":
            with LOCK:
                st = load_state()
                theme = str(body.get("theme", "xianjing_night"))
                st["scene_theme"] = theme
                persist(st)
                payload = build_payload(st, f"已切换洞府天象：{theme}", fx="aura")
            self._send_json(payload)
            return

        if clean_path == "/api/reset":
            with LOCK:
                st = create_initial_state()
                persist(st)
                payload = build_payload(st, "已重开洞府灵脉，一切归于初境。", fx="summon")
            self._send_json(payload)
            return

        self.send_error(HTTPStatus.NOT_FOUND)


def main() -> int:
    parser = argparse.ArgumentParser(description="Fanren 3D Cultivation Server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8788)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()

    st = load_state()
    persist(st)

    srv = ThreadingHTTPServer((args.host, args.port), Handler)
    url = f"http://{args.host}:{args.port}"
    print(f"🌌 凡人修仙传 3D 仙境洞府已启动: {url}")
    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n已关闭 3D 仙境服务。")
    finally:
        srv.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
