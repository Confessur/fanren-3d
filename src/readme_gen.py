"""README generator for Fanren 3D GitHub repository."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any, Dict

from src.characters import CHARACTER_MAP, CHARACTERS, TREASURE_MAP, realm_for_level
from src.engine import xp_for_level

DEFAULT_README_PATH = Path(__file__).resolve().parent.parent / "README.md"


def write_readme(state: Dict[str, Any], path: Path = DEFAULT_README_PATH) -> Path:
    active_id = state.get("active_character", "nangong_wan")
    spec = CHARACTER_MAP[active_id]
    prog = state["characters"][active_id]
    realm = realm_for_level(prog["level"])
    xp_max = xp_for_level(prog["level"])
    repo = os.environ.get("GITHUB_REPOSITORY") or "Confessur/fanren-3d"

    roster_rows = []
    for c in CHARACTERS:
        cp = state["characters"][c.id]
        cr = realm_for_level(cp["level"])
        flag = "🌟 **当前值守**" if c.id == active_id else "可随时切换"
        roster_rows.append(
            f"| **{c.name}** | {c.alias} | {c.sect} | {c.artifact} | `{cr['name']}` (第{cp['level']}重) | {flag} |"
        )

    treasures = [
        f"- {TREASURE_MAP[tid]['icon']} **{TREASURE_MAP[tid]['name']}** — {TREASURE_MAP[tid]['lore']}"
        for tid in state.get("treasures", [])
        if tid in TREASURE_MAP
    ]

    diary_rows = [
        f"| `{d['time']}` | `{d['character']}` | {d['text']} |"
        for d in state.get("diary", [])[:8]
    ]

    content = f"""<div align="center">

# 🌌 凡人修仙传 · 3D 仙境道侣洞府

*Three.js 实时 3D 仙境舞台 × 8 位国漫 3D CG 电影级出圈女修 × GitHub Actions 闭关修炼系统*

<h3>🚀 <a href="https://confessur.github.io/fanren-3d/">点击这里立即进入 3D 仙境在线体验</a></h3>

<br/>

<img src="./web/assets/characters/{spec.image_file}" alt="{spec.name}" width="320" />

### 当前值守道侣：**{spec.name}**（{spec.alias}）
> {prog.get('quote', spec.quotes[0])}

**境界**：`{realm['name']} · 第 {prog['level']} 重` (`{prog['xp']}/{xp_max}`) · **本命法宝**：`{spec.artifact}` · **灵力**：`{prog['spirit']}%` · **羁绊**：`{prog['affinity']}%`

</div>

---

## ✨ 八位出圈女修全收录（3D 舞台一键自由切换）

| 角色 | 称号 | 宗门 / 渊源 | 3D 本命法宝 | 当前境界 | 状态 |
| :--- | :--- | :--- | :--- | :---: | :---: |
{chr(10).join(roster_rows)}

---

## 🎒 洞府灵宝阁（已收集 {len(treasures)} 件）

{chr(10).join(treasures) if treasures else "_暂未寻得法宝_"}

---

## 📖 近期修仙历练日记

| 时间 | 角色 | 事迹 |
| :--- | :--- | :--- |
{chr(10).join(diary_rows)}

---

## 🚀 启动 3D 仙境交互体验

```bash
python server.py
```
打开 `http://127.0.0.1:8788` 即可畅享：
- **实时 Three.js 3D 仙境洞府**：白玉莲台、多层旋转八卦聚灵阵、8 套专属 3D 绕身法宝与飞剑阵、漫天灵气/桃花/渡劫天雷特效。
- **双引擎 3D 展台**：支持无缝切换「3D CG 影院模式」与「360° 真 3D 模型展台」，更支持直接拖拽外部 `.glb` / `.gltf` 专业 3D 角色模型上莲台！
- **GitHub Pages + Actions**：推送至 `{repo}` 开启 GitHub Pages 即可在线访问 3D 仙境，Actions 每 4 小时自动推进修为闭关。
"""
    path.write_text(content, encoding="utf-8")
    return path
