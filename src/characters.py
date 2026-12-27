"""Catalog of the 8 iconic female characters from 'A Record of a Mortal's Journey to Immortality' (凡人修仙传)."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Dict, List


@dataclass(frozen=True)
class CharacterSpec:
    id: str
    name: str
    alias: str
    sect: str
    artifact: str
    artifact_type: str  # zhuque_ring, violet_swords, jade_lotus, peach_petals, silver_crescent, frost_swords, jade_butterflies, rose_rings
    primary_color: str
    secondary_color: str
    ambient_color: str
    realm_start: str
    image_file: str
    bio: str
    quotes: List[str]


CHARACTERS: List[CharacterSpec] = [
    CharacterSpec(
        id="nangong_wan",
        name="南宫婉",
        alias="掩月仙子 · 素女轮回",
        sect="掩月宗 / 落云宗",
        artifact="朱雀环",
        artifact_type="zhuque_ring",
        primary_color="#f43f5e",
        secondary_color="#fbbf24",
        ambient_color="#3b0a18",
        realm_start="结丹初期",
        image_file="nangong_wan.jpg",
        bio="越国掩月宗长老，韩立结发道侣。容貌绝世温婉清冷，修炼《素女轮回功》，本命法宝朱雀环赤霞漫天。",
        quotes=[
            "“大道漫漫，只要道心不灭，你我终有重逢之日。”",
            "“朱雀环既出，此间邪魔休想近身半步。”",
            "“师弟，闭关虽要紧，也莫忘了保重道体。”",
            "“这一世修仙之路寂寥漫长，幸好有你并肩同行。”",
        ],
    ),
    CharacterSpec(
        id="zi_ling",
        name="紫灵仙子",
        alias="汪凝 · 乱星海第一美女",
        sect="妙音门",
        artifact="紫霞星纱剑",
        artifact_type="violet_swords",
        primary_color="#a855f7",
        secondary_color="#e879f9",
        ambient_color="#230b3b",
        realm_start="筑基后期",
        image_file="zi_ling.jpg",
        bio="本名汪凝，乱星海公认第一美人。绝代风华、聪慧果决，紫衣流霞间顾盼生辉，与韩立有着数百年宿命羁绊。",
        quotes=[
            "“乱星海风波诡谲，能得道友相助，汪凝铭记于心。”",
            "“紫气东来三万里，且看这星海浮沉谁主沉浮。”",
            "“韩道友，你这般谨慎，莫非还怕小女子算计你不成？”",
            "“纵使前路凶险，飞升灵界之心亦绝不退半步。”",
        ],
    ),
    CharacterSpec(
        id="yuan_yao",
        name="元瑶",
        alias="魁星绝色 · 碧纱仙子",
        sect="魁星岛 / 鬼灵门旧缘",
        artifact="碧玉还魂莲",
        artifact_type="jade_lotus",
        primary_color="#14b8a6",
        secondary_color="#67e8f9",
        ambient_color="#072b2c",
        realm_start="筑基后期",
        image_file="yuan_yao.jpg",
        bio="明艳清丽、重情重义的绝世女修。为救挚友不惜以身犯险施展还魂术，碧纱摇曳间自有一番深情风骨。",
        quotes=[
            "“元瑶此生不求长生无忧，只愿护得心中所念之人周全。”",
            "“碧莲绽放之时，阴冥之气自会化作满庭清辉。”",
            "“若真有来日飞升之机，道友可莫要忘了带元瑶同行。”",
            "“这缕青莲灵火，便赠与道友照亮前路吧。”",
        ],
    ),
    CharacterSpec(
        id="mo_caihuan",
        name="墨彩环",
        alias="凡尘白月光 · 嘉元佳人",
        sect="墨府 · 凡间红尘",
        artifact="折枝灵桃",
        artifact_type="peach_petals",
        primary_color="#fb7185",
        secondary_color="#fde68a",
        ambient_color="#2c101e",
        realm_start="红尘灵心",
        image_file="mo_caihuan.jpg",
        bio="墨大夫之女，无数读者心中的凡人白月光。虽无灵根却赤诚温柔，那句“没有灵根，真的不能修仙吗”成千古意难平。",
        quotes=[
            "“韩大哥……没有灵根，真的不能修仙吗？”",
            "“纵使岁月匆匆、红颜易老，彩环也会记得初见时的桃花。”",
            "“若是能再伴韩大哥多走一程，哪怕只是片刻光阴也足够了。”",
            "“这枝春桃开得正好，愿它替我常伴你修道左右。”",
        ],
    ),
    CharacterSpec(
        id="yin_yue",
        name="银月",
        alias="雪玲 · 银月狼族器灵",
        sect="灵界玲珑分魂",
        artifact="银月寒霜刃",
        artifact_type="silver_crescent",
        primary_color="#93c5fd",
        secondary_color="#f8fafc",
        ambient_color="#0d1b36",
        realm_start="元婴灵体",
        image_file="yin_yue.jpg",
        bio="银发如瀑、冷艳魅惑的器灵仙子，亦是陪伴韩立度过漫长修仙岁月的贴身知己。月华倾泻时，风华冠绝人灵两界。",
        quotes=[
            "“主人，闭关修炼虽苦，但银月会一直守在你身旁。”",
            "“月华如水，凡尘俗事何必挂怀，随我共赏星河吧。”",
            "“区区宵小，也敢在银月面前放肆？”",
            "“纵使记忆曾被尘封，心底那份牵挂却从未消散。”",
        ],
    ),
    CharacterSpec(
        id="chen_qiaoqian",
        name="陈巧倩",
        alias="黄枫师姐 · 青霜佳人",
        sect="黄枫谷",
        artifact="青霜七星剑",
        artifact_type="frost_swords",
        primary_color="#38bdf8",
        secondary_color="#e0f2fe",
        ambient_color="#0a2038",
        realm_start="筑基初期",
        image_file="chen_qiaoqian.jpg",
        bio="黄枫谷端庄温婉的师姐，外柔内刚、深藏情意。一袭月白青袍、青霜长剑在侧，是多少人心头最难忘的“陈师姐”。",
        quotes=[
            "“韩师弟，你若真要远行，万望一路珍重。”",
            "“青霜剑鸣，道心如镜，师姐自会守好这份剑意。”",
            "“有些话终究未曾说出口，化作清风随你去往天南之外吧。”",
            "“今日洞府灵气充沛，不如与师姐切磋几招剑诀？”",
        ],
    ),
    CharacterSpec(
        id="han_yunzhi",
        name="菡云芝",
        alias="灵蝶师妹 · 御灵清影",
        sect="灵兽山 / 御灵宗",
        artifact="翡翠灵蝶笛",
        artifact_type="jade_butterflies",
        primary_color="#34d399",
        secondary_color="#fef08a",
        ambient_color="#09291f",
        realm_start="筑基中期",
        image_file="han_yunzhi.jpg",
        bio="灵兽山清新灵动的温柔师妹，心地纯善、笑靥如花。一袭翠绿罗裙，灵蝶翩跹环绕，是冰冷修仙界里难得的暖色。",
        quotes=[
            "“韩大哥！你看这些灵蝶，今天飞得格外欢喜呢！”",
            "“灵草又长出新芽了，待会儿炼成丹药分你一半呀~”",
            "“不管过了多少年，大哥永远是云芝最信任的人。”",
            "“翠影摇风，愿这点点生机能抚平你闭关的疲惫。”",
        ],
    ),
    CharacterSpec(
        id="dong_xuaner",
        name="董萱儿",
        alias="红拂爱女 · 绯霞绝色",
        sect="黄枫谷 / 合欢宗",
        artifact="绯霞合欢环",
        artifact_type="rose_rings",
        primary_color="#ec4899",
        secondary_color="#fbbf24",
        ambient_color="#330b24",
        realm_start="结丹初期",
        image_file="dong_xuaner.jpg",
        bio="红拂仙子之女，天生媚骨、明艳动人。绯红鎏金纱裙风姿绰约，眼波流转间自带万种风情，才貌双绝。",
        quotes=[
            "“怎么，才这么会儿没见，就不敢直视本小姐的眼睛啦？”",
            "“合欢秘术可不只是好看而已，要试试我的绯霞环吗？”",
            "“哼，全天南想陪本小姐论道的人排到山门外，偏偏我就找你。”",
            "“绯霞漫天，今晚的洞府可不许冷清了哦~”",
        ],
    ),
]

CHARACTER_MAP: Dict[str, CharacterSpec] = {c.id: c for c in CHARACTERS}


REALMS: List[Dict[str, object]] = [
    {"id": "qi", "name": "炼气期", "min_level": 1, "title": "初入仙途"},
    {"id": "foundation", "name": "筑基期", "min_level": 3, "title": "道基初成"},
    {"id": "core", "name": "结丹期", "min_level": 6, "title": "金丹大道"},
    {"id": "nascent", "name": "元婴期", "min_level": 10, "title": "元婴老祖"},
    {"id": "deity", "name": "化神期", "min_level": 15, "title": "化神尊者"},
    {"id": "void", "name": "炼虚期", "min_level": 22, "title": "破界飞升"},
]


def realm_for_level(level: int) -> Dict[str, object]:
    chosen = REALMS[0]
    for r in REALMS:
        if level >= int(r["min_level"]):
            chosen = r
    return chosen


TREASURES: List[Dict[str, str]] = [
    {"id": "zhangtian_bottle", "name": "掌天瓶", "rarity": "legendary", "icon": "🏺", "lore": "蕴含造化绿液的神秘小瓶，可催熟万年灵药。"},
    {"id": "qingzhu_swords", "name": "青竹蜂云剑", "rarity": "legendary", "icon": "⚔️", "lore": "万年玄铁与金雷竹炼制的成套本命飞剑，辟邪神雷震慑诸魔。"},
    {"id": "xutian_ding", "name": "虚天鼎", "rarity": "legendary", "icon": "⚱️", "lore": "乱星海第一通天灵宝，内藏乾坤蓝焰。"},
    {"id": "fenglei_wings", "name": "风雷翅", "rarity": "epic", "icon": "🪽", "lore": "融合雷鹏之羽炼成，瞬息千里、化虹遁空。"},
    {"id": "shijin_chong", "name": "成熟体噬金虫", "rarity": "epic", "icon": "🪲", "lore": "上古奇虫榜名列前茅，无物不噬。"},
    {"id": "tianlei_bamboo", "name": "万年天雷竹", "rarity": "rare", "icon": "🎋", "lore": "自带辟邪神雷气息的稀世灵材。"},
    {"id": "zhuji_dan", "name": "极品筑基丹", "rarity": "rare", "icon": "💊", "lore": "丹纹圆满，可大幅提升筑基突破几率。"},
    {"id": "huanglong_dan", "name": "黄龙丹", "rarity": "common", "icon": "✨", "lore": "精进修为的基础灵丹，温润滋养经脉。"},
    {"id": "ling_shi", "name": "高阶灵石", "rarity": "common", "icon": "💎", "lore": "晶莹剔透的精纯灵石，布阵修炼皆宜。"},
    {"id": "luoyun_jade", "name": "落云宗玉简", "rarity": "common", "icon": "📜", "lore": "记载天南秘闻与上古聚灵阵图。"},
]

TREASURE_MAP: Dict[str, Dict[str, str]] = {t["id"]: t for t in TREASURES}


def characters_as_dicts() -> List[Dict[str, object]]:
    return [asdict(c) for c in CHARACTERS]
