"""CLI runner for Fanren 3D GitHub Actions."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.engine import load_state, perform_action, run_cultivate_tick, save_state, select_character
from src.readme_gen import write_readme


def main() -> int:
    parser = argparse.ArgumentParser(description="Fanren 3D Cultivation CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_tick = sub.add_parser("tick")
    p_tick.add_argument("--hours", type=int, default=4)

    p_act = sub.add_parser("action")
    p_act.add_argument("--action", required=True)
    p_act.add_argument("--actor", default="韩道友")

    p_sel = sub.add_parser("select")
    p_sel.add_argument("--character", required=True)

    args = parser.parse_args()
    state = load_state()

    if args.cmd == "tick":
        res = run_cultivate_tick(state, hours=args.hours)
    elif args.cmd == "action":
        res = perform_action(state, action=args.action, actor=args.actor)
    else:
        res = select_character(state, args.character)

    save_state(state)
    write_readme(state)
    print(json.dumps(res, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
