"""Cultivation simulation engine for Fanren 3D."""

from __future__ import annotations

import json
import random
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from src.characters import (
    CHARACTER_MAP,
    CHARACTERS,
    TREASURE_MAP,
    TREASURES,
    realm_for_level,
)

TZ_CST = timezone(timedelta(hours=8))
DEFAULT_STATE_PATH = Path(__file__).resolve().parent.parent / "web" / "data" / "state.json"


def now_cst() -> datetime:
    return datetime.now(TZ_CST)


def clamp(v: float, lo: int = 0, hi: int = 100) -> int:
    return max(lo, min(hi, int(round(v))))


def xp_for_level(level: int) -> int:
    return int(60 + (level - 1) * 45 + (level - 1) ** 2 * 5)


def _new_char_progress(char_id: str) -> Dict[str, Any]:
    spec = CHARACTER_MAP[char_id]
    start_lvl = 3 if "筑基" in spec.realm_start else (6 if "结丹" in spec.realm_start else (10 if "元婴" in spec.realm_start else 1))
    return {
        "level": start_lvl,
        "xp": 20,
        "spirit": 88,      # 灵力
        "affinity": 72,    # 道心羁绊 / 好感
        "focus": 90,       # 心境
        "interactions": 0,
        "quote": spec.quotes[0],
    }


def create_initial_state(active_character: str = "nangong_wan") -> Dict[str, Any]:
    now = now_cst()
    if active_character not in CHARACTER_MAP:
        active_character = CHARACTERS[0].id
    progress = {c.id: _new_char_progress(c.id) for c in CHARACTERS}
    return {
        "active_character": active_character,
        "scene_theme": "xianjing_night",  # xianjing_night, sunset_peak, jade_mist, crimson_moon
        "view_mode": "cg3d",              # cg3d, model3d
        "sim_time": now.isoformat(timespec="seconds"),
        "age_days": 1,
        "ticks": 0,
        "characters": progress,
        "treasures": ["ling_shi", "huanglong_dan"],
        "diary": [
            {
                "time": now.strftime("%Y-%m-%d %H:%M"),
                "actor": "天道",
                "character": CHARACTER_MAP[active_character].name,
                "text": f"灵脉初开，{CHARACTER_MAP[active_character].name}降临洞府白玉莲台，仙途由此启幕。",
            }
        ],
    }


def load_state(path: Path = DEFAULT_STATE_PATH) -> Dict[str, Any]:
    if not path.exists():
        st = create_initial_state()
        save_state(st, path)
        return st
    with path.open("r", encoding="utf-8") as f:
        st = json.load(f)
    # Backfill any missing characters
    chars = st.setdefault("characters", {})
    for c in CHARACTERS:
        if c.id not in chars:
            chars[c.id] = _new_char_progress(c.id)
    if st.get("active_character") not in CHARACTER_MAP:
        st["active_character"] = CHARACTERS[0].id
    return st


def save_state(state: Dict[str, Any], path: Path = DEFAULT_STATE_PATH) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)


def _add_diary(state: Dict[str, Any], actor: str, char_name: str, text: str) -> None:
    stamp = now_cst().strftime("%Y-%m-%d %H:%M")
    diary: List[Dict[str, str]] = state.setdefault("diary", [])
    diary.insert(0, {"time": stamp, "actor": actor, "character": char_name, "text": text})
    del diary[25:]


def _apply_xp(prog: Dict[str, Any], amount: int, char_name: str, events: List[str]) -> bool:
    """Returns True if realm breakthrough occurred."""
    old_realm = realm_for_level(prog["level"])["name"]
    prog["xp"] = int(prog.get("xp", 0)) + amount
    leveled = False
    while prog["xp"] >= xp_for_level(prog["level"]):
        prog["xp"] -= xp_for_level(prog["level"])
        prog["level"] += 1
        leveled = True
    new_realm = realm_for_level(prog["level"])["name"]
    if new_realm != old_realm:
        events.append(f"⚡ 渡劫突破！{char_name} 冲破瓶颈，晋阶【{new_realm}】！")
        return True
    if leveled:
        events.append(f"✨ 修为精进！{char_name} 升至第 {prog['level']} 重！")
    return False


def select_character(state: Dict[str, Any], char_id: str) -> Dict[str, Any]:
    if char_id not in CHARACTER_MAP:
        return {"ok": False, "message": f"未找到角色 {char_id}", "events": [], "fx": "none"}
    state["active_character"] = char_id
    spec = CHARACTER_MAP[char_id]
    prog = state["characters"][char_id]
    prog["quote"] = random.choice(spec.quotes)
    _add_diary(state, "道友", spec.name, f"仙光流转，迎请【{spec.name} · {spec.alias}】登临白玉莲台。")
    return {
        "ok": True,
        "message": f"已切换至【{spec.name}】（{spec.sect} · 本命法宝：{spec.artifact}）",
        "events": [],
        "fx": "summon",
    }


def perform_action(
    state: Dict[str, Any],
    action: str,
    actor: str = "韩道友",
    seed: Optional[int] = None,
) -> Dict[str, Any]:
    rng = random.Random(seed)
    char_id = state["active_character"]
    spec = CHARACTER_MAP[char_id]
    prog = state["characters"][char_id]
    events: List[str] = []
    fx = "aura"

    if action == "elixir":
        # 赐予灵丹
        prog["spirit"] = clamp(prog["spirit"] + 26)
        prog["affinity"] = clamp(prog["affinity"] + 8)
        prog["focus"] = clamp(prog["focus"] + 6)
        xp_gain = 32
        fx = "elixir"
        msg = f"{actor} 奉上一枚温润灵丹，{spec.name} 灵力 +26、修为 +{xp_gain}！"
        prog["quote"] = rng.choice(spec.quotes)

    elif action == "meditate":
        # 洞府吐纳双修
        prog["spirit"] = clamp(prog["spirit"] + 34)
        prog["focus"] = clamp(prog["focus"] + 18)
        prog["affinity"] = clamp(prog["affinity"] + 12)
        xp_gain = 26
        fx = "meditate"
        msg = f"{actor} 与 {spec.name} 在聚灵阵中共坐吐纳，心境通明、羁绊 +12、修为 +{xp_gain}。"
        prog["quote"] = rng.choice(spec.quotes)

    elif action == "spar":
        # 祭出法宝切磋剑诀
        prog["spirit"] = clamp(prog["spirit"] - 10)
        prog["focus"] = clamp(prog["focus"] + 10)
        prog["affinity"] = clamp(prog["affinity"] + 10)
        xp_gain = 42
        fx = "artifact"
        msg = f"{spec.name} 祭出本命法宝【{spec.artifact}】演练仙诀，灵光漫天，修为 +{xp_gain}！"
        prog["quote"] = rng.choice(spec.quotes)

    elif action == "talk":
        # 倾心论道
        prog["affinity"] = clamp(prog["affinity"] + 16)
        prog["focus"] = clamp(prog["focus"] + 8)
        xp_gain = 18
        fx = "petals"
        quote = rng.choice(spec.quotes)
        prog["quote"] = quote
        msg = f"{spec.name} 轻声言道：{quote}（道心羁绊 +16）"

    elif action == "explore":
        # 秘境寻宝
        prog["spirit"] = clamp(prog["spirit"] - 12)
        xp_gain = 36
        fx = "artifact"
        owned = set(state.get("treasures", []))
        weights = []
        rarity_w = {"common": 45, "rare": 30, "epic": 16, "legendary": 9}
        for t in TREASURES:
            w = rarity_w[t["rarity"]] * (2.5 if t["id"] not in owned else 0.7)
            weights.append(w)
        picked = rng.choices(TREASURES, weights=weights, k=1)[0]
        if picked["id"] not in owned:
            state.setdefault("treasures", []).append(picked["id"])
            msg = f"{spec.name} 深入虚天秘境，竟寻得稀世奇珍 {picked['icon']}【{picked['name']}】！"
            events.append(f"🎁 获得新法宝：{picked['icon']} {picked['name']} — {picked['lore']}")
        else:
            xp_gain += 24
            msg = f"{spec.name} 游历秘境再遇 {picked['icon']}【{picked['name']}】，炼化灵气转化为 +{xp_gain} 修为！"

    elif action == "breakthrough":
        # 强行灌顶突破至下一大境界
        cur_realm = realm_for_level(prog["level"])["name"]
        need = max(1, xp_for_level(prog["level"]) - prog["xp"])
        # Advance until realm changes or +2 levels
        target_lvl = prog["level"] + 1
        while target_lvl < 25 and realm_for_level(target_lvl)["name"] == cur_realm:
            need += xp_for_level(target_lvl)
            target_lvl += 1
        xp_gain = need
        prog["spirit"] = 100
        prog["focus"] = 100
        fx = "breakthrough"
        msg = f"天劫云聚！{actor} 引动天地灵气灌顶，助 {spec.name} 冲击更高境界！"

    else:
        return {"ok": False, "message": f"未知修仙指令: {action}", "events": [], "fx": "none"}

    prog["interactions"] = int(prog.get("interactions", 0)) + 1
    broke = _apply_xp(prog, xp_gain, spec.name, events)
    if broke:
        fx = "breakthrough"
    _add_diary(state, actor, spec.name, msg)
    return {"ok": True, "message": msg, "events": events, "fx": fx}


def run_cultivate_tick(state: Dict[str, Any], hours: int = 4) -> Dict[str, Any]:
    char_id = state["active_character"]
    spec = CHARACTER_MAP[char_id]
    prog = state["characters"][char_id]
    events: List[str] = []

    state["ticks"] = int(state.get("ticks", 0)) + 1
    state["age_days"] = int(state.get("age_days", 1)) + max(0, hours // 12)
    state["sim_time"] = (now_cst() + timedelta(hours=hours)).isoformat(timespec="seconds")

    prog["spirit"] = clamp(prog["spirit"] + 12)
    prog["focus"] = clamp(prog["focus"] + 6)
    xp_gain = 22 + random.randint(4, 14)
    broke = _apply_xp(prog, xp_gain, spec.name, events)
    prog["quote"] = random.choice(spec.quotes)

    msg = f"洞府聚灵阵自动运转 {hours} 时辰，{spec.name} 吐纳天地灵气，修为 +{xp_gain}。"
    _add_diary(state, "聚灵阵", spec.name, msg)
    return {
        "ok": True,
        "message": msg,
        "events": events,
        "fx": "breakthrough" if broke else "meditate",
    }
