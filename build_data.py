#!/usr/bin/env python3
"""
Compile all 頻率404 local data (characters, daily episodes, Hyakumonogatari stories & chapters,
special visual galleries, and SUNO music links) into data/site-data.js for the official website.
"""
import glob
import json
import os
import re

ROOT = "/Users/robin/Documents/頻率404"
DAILY_DIR = os.path.join(ROOT, "freq404-daily")
HYAKU_DIR = os.path.join(ROOT, "神木高中百物語")
XMAS_DIR = os.path.join(ROOT, "christmas_28shots")
SITE_DIR = os.path.join(ROOT, "official-site")
MEDIA_DIR = os.path.join(SITE_DIR, "media")
DATA_DIR = os.path.join(SITE_DIR, "data")


def ensure_symlinks():
    os.makedirs(MEDIA_DIR, exist_ok=True)
    os.makedirs(DATA_DIR, exist_ok=True)
    links = {
        "freq404-daily": "../../freq404-daily",
        "hyaku-root": "../../神木高中百物語",
        "christmas": "../../christmas_28shots",
    }
    for name, target in links.items():
        link_path = os.path.join(MEDIA_DIR, name)
        if os.path.islink(link_path) or os.path.exists(link_path):
            os.unlink(link_path)
        os.symlink(target, link_path)


def rel_daily(path_in_daily: str) -> str:
    return f"media/freq404-daily/{path_in_daily.lstrip('/')}"


def rel_hyaku(path_in_hyaku: str) -> str:
    return f"media/hyaku-root/{path_in_hyaku.lstrip('/')}"


def list_chat_pages(output_rel_dir: str):
    abs_dir = os.path.join(DAILY_DIR, output_rel_dir)
    # Prefer chat_01.jpg, chat_02.jpg...; fallback for 001-pudding (chat_01-layout-v2.jpg)
    standard = sorted(
        [
            os.path.basename(p)
            for p in glob.glob(os.path.join(abs_dir, "chat_[0-9][0-9].jpg"))
        ]
    )
    if standard:
        return [rel_daily(f"{output_rel_dir}/{f}") for f in standard]
    # Fallback for 001-pudding
    v2 = sorted(
        [
            os.path.basename(p)
            for p in glob.glob(os.path.join(abs_dir, "chat_*layout-v2.jpg"))
        ]
    )
    if v2:
        return [rel_daily(f"{output_rel_dir}/{f}") for f in v2]
    any_jpg = sorted(
        [
            os.path.basename(p)
            for p in glob.glob(os.path.join(abs_dir, "chat_*.jpg"))
        ]
    )
    return [rel_daily(f"{output_rel_dir}/{f}") for f in any_jpg]


def list_scene_photos(output_rel_dir: str, photo_ids=None):
    abs_dir = os.path.join(DAILY_DIR, output_rel_dir)
    found = []
    seen = set()

    if photo_ids:
        for pid in photo_ids:
            for ext in ("png", "jpg", "jpeg", "webp"):
                cand = os.path.join(abs_dir, f"{pid}.{ext}")
                if os.path.exists(cand):
                    found.append({"id": pid, "src": rel_daily(f"{output_rel_dir}/{pid}.{ext}")})
                    seen.add(os.path.basename(cand))
                    break
            else:
                # Check parent dir if output_rel_dir is a subdir (e.g., correct-cover-v3)
                parent_rel = os.path.dirname(output_rel_dir)
                parent_abs = os.path.join(DAILY_DIR, parent_rel)
                for suffix in ("-v2", ""):
                    for ext in ("png", "jpg"):
                        cand = os.path.join(parent_abs, f"{pid}{suffix}.{ext}")
                        if os.path.exists(cand):
                            found.append(
                                {"id": pid, "src": rel_daily(f"{parent_rel}/{pid}{suffix}.{ext}")}
                            )
                            seen.add(os.path.basename(cand))
                            break
                    else:
                        continue
                    break

    if not found:
        ignore_prefixes = ("avatar-", "chat_", "background", "bg.", "bg_")
        for p in sorted(glob.glob(os.path.join(abs_dir, "*.png")) + glob.glob(os.path.join(abs_dir, "*.jpg"))):
            bn = os.path.basename(p)
            if any(bn.startswith(pref) for pref in ignore_prefixes):
                continue
            if bn in seen:
                continue
            found.append({"id": os.path.splitext(bn)[0], "src": rel_daily(f"{output_rel_dir}/{bn}")})
            seen.add(bn)
    return found


def build_members():
    with open(os.path.join(DAILY_DIR, "config/characters.json"), "r", encoding="utf-8") as f:
        cdata = json.load(f)["characters"]

    rich_profiles = {
        "qx": {
            "zodiac": "射手座",
            "color_name": "深森林綠 × 琥珀黃",
            "accent": "#e9b44c",
            "accent_secondary": "#2d6a4f",
            "core_keyword": "創意與旋律",
            "quote": "「有些話直接說出來太浪費了，我想先看看能不能寫成歌。」",
            "stage_voice": "清亮但不尖，帶自然氣音；中音區有少年感，高音不追求硬吼，副歌常由三重和聲把空間撐開。",
            "instrument": "黑色 Stratocaster 系電吉他；偏好旋律性吉他線條，不迷戀炫技。",
            "motifs": ["秋風", "舊耳機", "夜間公車", "路燈", "落葉", "錄音帶", "未發送的草稿"],
            "music_personality": "旋律優先。寧可刪掉一段複雜變拍，也不願犧牲主旋律的記憶點。寫詞偏好用物件、場景與動作承載感情。",
            "weakness": "想太多。對訊息中的標點、語氣和停頓都會過度分析；創作時也容易捨不得刪。",
            "hobbies": "沒有目的地的散步、拍路燈與窗景、收藏車票／電影票／包裝紙、記錄奇怪招牌、用手機錄突然想到的旋律。",
            "favorite_food": "草莓果醬烤吐司、咖哩飯、蛋包飯、焦糖布丁、鹽味薯條、熱奶茶",
            "disliked_food": "葡萄乾、芹菜；對「水果放進鹹食」抱有高度戒心",
            "favorite_music": "Lamp、東京事變、落日飛車、大象體操、Suchmos、The Cardigans、山下達郎、竹內瑪莉亞",
            "favorite_books": "短篇小說、都市小說、散文、詩集、帶少量科幻概念的文學作品；喜歡結尾留白",
            "favorite_movies": "《藍色大門》、《重慶森林》、《情書》、《花與愛麗絲》、《Before Sunrise》",
            "daily_habit": "手機裡有大量名稱混亂的 Demo；常把普通物件拍下來當歌詞素材。寫歌越卡越容易一個人出去走路。",
            "avatar_file": "output/009-mystery-casebook/avatar-qx.png",
        },
        "dy": {
            "zodiac": "摩羯座",
            "color_name": "深海軍藍 × 象牙白",
            "accent": "#7da2ff",
            "accent_secondary": "#1e3a5f",
            "core_keyword": "結構與決策",
            "quote": "「我的工作不是讓所有人聽我的，是讓四個人的聲音最後還能聽起來像同一首歌。」",
            "stage_voice": "中低音偏厚、穩定，是三重和聲的低聲部支柱；不搶主旋律，但一拿掉就會明顯變薄。",
            "instrument": "白色四弦電貝斯；偏好旋律型 Bass Line、下降低音與切分，重視「少一點也能更有力」。",
            "motifs": ["冬夜", "月光", "書頁", "車站月台", "咖啡杯", "低音弦", "整齊貼好的標籤"],
            "music_personality": "最在意結構、節奏與整體比例。會問「這首歌真正要講什麼？」也敢在截止前拍板，決定錯了也不甩鍋。",
            "weakness": "太習慣用理性解決事情，也容易把「團長應該負責」理解成「什麼都自己接」。真正累的時候反而不容易主動求助。",
            "hobbies": "二手書店、夜間散步、拼圖、數獨、整理播放清單、看星星、手沖咖啡、整理樂團器材與版本檔案。",
            "favorite_food": "蕎麥麵、咖哩烏龍麵、茶碗蒸、烤飯糰、黑咖啡、抹茶甜點",
            "disliked_food": "大量鮮奶油、過油炸物；不喜歡「吃到第三口就只剩同一個甜味」",
            "favorite_music": "toe、tricot、大象體操、Men I Trust、Vulfpeck、CASIOPEA",
            "favorite_books": "推理小說、短篇科幻、心理小說、音樂散文；喜歡前面早已留下伏筆的作品",
            "favorite_movies": "《異星入境》、《在車上》、《我的完美日常》、《小森林》、《海街日記》",
            "daily_habit": "排練表、器材箱、導線和備份檔案都有標籤；群組公告通常由她置頂。常隨身帶行動電源與備用轉接頭。",
            "avatar_file": "output/009-mystery-casebook/avatar-dy.png",
        },
        "ch": {
            "zodiac": "牡羊座",
            "color_name": "奶茶棕 × 淡櫻粉",
            "accent": "#f2b8c6",
            "accent_secondary": "#a67c5b",
            "core_keyword": "和聲與色彩",
            "quote": "「旋律已經很好了，我只是幫它換一種光。」",
            "stage_voice": "柔亮、有氣息感，中高音漂亮；常負責三度／六度上方和聲，讓副歌突然變得開闊。",
            "instrument": "88鍵舞台電鋼琴／合成器；擅長 Rhodes、延伸和弦、和聲色彩與空間安排。",
            "motifs": ["春雨", "咖啡杯", "琴鍵", "花瓣", "窗邊", "午後陽光", "底片相機"],
            "music_personality": "替 404 處理「光線」：透過 Maj7、Maj9、9th、13th 與音色配置換成不同情緒。常說「鍵盤不是牆紙」。",
            "weakness": "太習慣照顧別人的情緒。真正不開心時反而會變得非常客氣；這時冬月通常第一個發現。",
            "hobbies": "咖啡廳巡禮、底片攝影、香氛、唱片行、展覽、做甜點、整理和弦進行；會記「哪家店下午四點的光最好」。",
            "favorite_food": "可麗露、奶油燉飯、法式吐司、草莓蛋糕、焙茶甜點、拿鐵",
            "disliked_food": "香菜、過甜飲料；對甜點烘焙品質非常挑",
            "favorite_music": "Lamp、cero、Suchmos、T-SQUARE、Steely Dan、Hiatus Kaiyote、PREP、大貫妙子",
            "favorite_books": "戀愛小說、散文、女性成長小說、藝術與音樂散文；偏愛人物沒有說出口的小動作",
            "favorite_movies": "《花樣年華》、《愛在黎明破曉時》、《海街日記》、《情書》、《橫道世之介》",
            "daily_habit": "常在手機備忘錄記和弦，不記歌詞；對團員穿搭與舞台色調很有意見。排練緊繃時會主動提議去買飲料、換空氣。",
            "avatar_file": "output/009-mystery-casebook/avatar-ch.png",
        },
        "xf": {
            "zodiac": "獅子座",
            "color_name": "紫羅蘭 × 亮橘色",
            "accent": "#fb923c",
            "accent_secondary": "#8b5cf6",
            "core_keyword": "節奏與動能",
            "quote": "「想那麼久幹嘛？先打一遍，不對再改。」",
            "stage_voice": "明亮、有彈性，最適合節奏型短句、喊聲與高能量回應；是三重和聲裡的生命力。",
            "instrument": "原聲鼓組；偏愛乾脆、攻擊感清楚的 Snare，擅長 Ghost Notes、切分、Tom 過門與戲劇性停拍。",
            "motifs": ["夏日午後", "柏油路熱氣", "汽水瓶", "棒球帽", "風扇", "雷陣雨", "鼓棒"],
            "music_personality": "節奏是她理解歌曲的方法。知道什麼時候把副歌推上去，也知道大停頓後最後一拍有多重要。",
            "weakness": "太快。講話、決定和行動都快，正在學習「有時候陪著坐著也是一種行動」。",
            "hobbies": "騎腳踏車、羽球、街機節奏遊戲、逛夜市、看 Live、唱片行、打鼓影片、收集棒球帽。",
            "favorite_food": "鹽酥雞（蒜頭、九層塔、胡椒多）、炒麵麵包、章魚燒、炸雞、檸檬汽水、冰棒、西瓜",
            "disliked_food": "苦瓜，以及「盤子很大、食物只有一口」的過度精緻料理",
            "favorite_music": "SCANDAL、tricot、Paramore、POLKADOT STINGRAY、toe、CHAI、Red Hot Chili Peppers",
            "favorite_books": "漫畫、冒險小說、音樂人傳記、青春小說；喜歡樂團在還沒有人聽時如何撐下去的故事",
            "favorite_movies": "《搖滾教室》、《樂來越愛你》、《貝克街的亡靈》、《Baby Driver》、《青春電幻物語》",
            "daily_habit": "走路會不自覺用手指打拍子；桌面只要有筆就可能變成鼓棒。群組最常丟貼圖和語音，卡關時第一個拉大家去吃東西。",
            "avatar_file": "output/009-mystery-casebook/avatar-xf.png",
        },
    }

    order = ["qx", "dy", "ch", "xf"]
    members = []
    for key in order:
        c = cdata[key]
        r = rich_profiles[key]
        refs = c["references"]
        members.append(
            {
                "id": key,
                "name": c["name"],
                "real_name": c["real_name"],
                "nickname": c["nickname"],
                "grade": f"高{'二' if c['grade'] == 2 else '一'}",
                "birthday": c["birthday"].replace("-", "月") + "日",
                "zodiac": r["zodiac"],
                "height_cm": c["height_cm"],
                "roles": c["roles"],
                "personality": c["personality"],
                "voice_style": c["voice"],
                "chat_signature": c["chat_expression_style"]["signature"],
                "chat_examples": c["chat_expression_style"]["examples"],
                "sticker_ids": c["sticker_ids"],
                "stickers": [rel_daily(f"assets/stickers/{sid}.jpg") for sid in c["sticker_ids"]],
                "images": {
                    "avatar": rel_daily(r["avatar_file"]),
                    "portrait": rel_daily(refs["portrait"]),
                    "fullbody": rel_daily(refs["fullbody"]),
                    "turnaround_front": rel_daily(refs["turnaround_front"]),
                    "turnaround_side": rel_daily(refs["turnaround_side"]),
                    "turnaround_back": rel_daily(refs["turnaround_back"]),
                },
                **{k: v for k, v in r.items() if k != "avatar_file"},
            }
        )
    return members


def build_relationships():
    return [
        {
            "pair": "秋雪 × 冬月",
            "tag": "創作衝動 × 結構收斂",
            "desc": "秋雪常把歌越寫越多，冬月負責把真正重要的部分留下。兩人常在段落長度、變拍與編曲密度上拉扯，但也因此把歌曲磨得更準。",
        },
        {
            "pair": "秋雪 × 春花",
            "tag": "旋律 × 和聲色彩",
            "desc": "春花常在不改動主旋律的前提下替秋雪的歌曲換一種光。兩人相處帶著學姐與學妹的輕鬆調侃。",
        },
        {
            "pair": "秋雪 × 夏風",
            "tag": "想法很多 × 先做再說",
            "desc": "最容易一起失控的一組。秋雪提出怪點子，夏風通常先回答「可以啊」，然後冬月才開始計算後果。夏風也是最能把秋雪拉回現場的人。",
        },
        {
            "pair": "冬月 × 春花",
            "tag": "團長 × 學姐",
            "desc": "冬月是正式團長，春花是唯一高二學姐。冬月負責事情，春花擅長處理人；沒有權力競爭，是最安穩的雙重心。",
        },
        {
            "pair": "冬月 × 夏風",
            "tag": "煞車 × 油門",
            "desc": "夏風習慣先動手，冬月習慣先確認。夏風很服冬月，因為冬月的決定一定連責任一起接；冬月也知道夏風是讓討論變成演奏的關鍵。",
        },
        {
            "pair": "春花 × 夏風",
            "tag": "學姐 × 最會黏人的學妹",
            "desc": "夏風最常拿新鼓 Fill 給春花聽，也最容易被春花一句「學妹」鎮住。404 最鮮明的學姐學妹互動。",
        },
    ]


def build_daily_episodes():
    daily_specs = [
        ("001", "001-pudding", "output/001-pudding", "放學後的焦糖布丁"),
        ("002", "002-school-ufo", "output/002-school-ufo", "它剛剛真的在那裡"),
        ("003", "003-selfie-light", "output/003-selfie-light", "我明明只是在拍瀏海"),
        ("004", "004-corridor-shadow", "output/004-corridor-shadow", "偏偏只有這張馬尾綁得好"),
        ("005", "005-corridor-expressions", "output/005-corridor-expressions", "外星人可以，醜照不行"),
        ("006", "006-corridor-detours", "output/006-corridor-detours", "等一下，我不是在問晚餐"),
        ("007", "007-dream-late", "output/007-dream-late", "遲到原因：地球版本"),
        ("008", "008-last-pineapple-bun", "output/008-last-pineapple-bun", "最後一個菠蘿"),
        ("009", "009-mystery-casebook", "output/009-mystery-casebook/correct-cover-v3", "樹下附一本書（百物語序章）"),
    ]

    episodes = []
    for num, sid, out_rel, fallback_title in daily_specs:
        spath = os.path.join(DAILY_DIR, f"scenes/{sid}.json")
        with open(spath, "r", encoding="utf-8") as f:
            sd = json.load(f)
        story = sd.get("story", {}) if isinstance(sd.get("story"), dict) else {}
        title = story.get("title") or fallback_title
        if num == "009":
            title = "樹下附一本書"
        premise = sd.get("premise") or story.get("premise") or ""
        pages = list_chat_pages(out_rel)

        # Photo IDs from scene JSON
        photo_ids = []
        raw_photos = sd.get("photos")
        if isinstance(raw_photos, list):
            for ph in raw_photos:
                if isinstance(ph, dict) and ph.get("id"):
                    photo_ids.append(ph["id"])
        elif isinstance(raw_photos, dict):
            photo_ids = list(raw_photos.keys())

        photos = list_scene_photos(out_rel, photo_ids if num != "001" else None)
        cover = photos[0]["src"] if photos else (pages[0] if pages else "")

        episodes.append(
            {
                "number": num,
                "id": sid,
                "title": title,
                "is_prologue": num == "009",
                "premise": premise,
                "cover": cover,
                "pages": pages,
                "page_count": len(pages),
                "photos": photos,
            }
        )
    return episodes


def build_hyakumonogatari():
    with open(os.path.join(HYAKU_DIR, "神木高中百物語_設定.json"), "r", encoding="utf-8") as f:
        setting = json.load(f)
    with open(os.path.join(HYAKU_DIR, "progress.json"), "r", encoding="utf-8") as f:
        prog = json.load(f)

    stage_labels = {
        "discovery": "發現篇",
        "investigation": "調查篇",
        "ending": "結局篇",
    }
    part_nums = {1: "①", 2: "②", 3: "③", 4: "④"}

    # Build ordered chapters from progress.json
    ordered_chapters = []
    chapters_by_story = {}

    for seq_idx, h in enumerate(prog["history"], 1):
        story_num = h["story_number"]
        stage = h["stage"]
        part = h.get("part", 1)
        out_rel = h.get("revised_output_dir") or h["output_dir"]
        scene_rel = h.get("revised_scene_path") or h["scene_path"]

        pages = list_chat_pages(out_rel)
        photos = list_scene_photos(out_rel, h.get("photo_ids"))

        summary = (h.get("summary") or "").strip()
        time_relation = ""
        scene_abs = os.path.join(DAILY_DIR, scene_rel)
        if os.path.exists(scene_abs):
            with open(scene_abs, "r", encoding="utf-8") as sf:
                sd = json.load(sf)
            st = sd.get("story", {}) if isinstance(sd.get("story"), dict) else {}
            time_relation = st.get("time_relation") or ""
            if not summary:
                summary = time_relation or st.get("summary") or st.get("premise") or ""

        stage_label = f"{stage_labels.get(stage, stage)}{part_nums.get(part, str(part))}"
        ch_obj = {
            "seq": seq_idx,
            "scene_id": h["scene_id"],
            "story_number": story_num,
            "story_code": f"SMH-{story_num:03d}",
            "stage": stage,
            "part": part,
            "stage_label": stage_label,
            "summary": summary,
            "time_relation": time_relation,
            "participants": h.get("participants", {}),
            "open_threads": h.get("open_threads", []),
            "pages": pages,
            "page_count": len(pages),
            "photos": photos,
            "cover": photos[0]["src"] if photos else (pages[0] if pages else ""),
        }
        ordered_chapters.append(ch_obj)
        chapters_by_story.setdefault(story_num, []).append(ch_obj)

    visible_set = set(prog.get("book_state", {}).get("visible_content_numbers", []))
    story_progress = prog.get("story_progress", {})

    stories = []
    for s in sorted(setting["stories"], key=lambda x: x["number"]):
        num = s["number"]
        num_str = f"{num:03d}"
        sp = story_progress.get(num_str, {})
        chs = chapters_by_story.get(num, [])
        is_published = len(chs) > 0
        is_visible = num in visible_set or is_published

        # Pick best cover image for published story
        cover = ""
        if chs:
            for c in chs:
                if c["photos"]:
                    cover = c["photos"][0]["src"]
                    break
            if not cover and chs[0]["pages"]:
                cover = chs[0]["pages"][0]

        status = "unrevealed"
        if is_published:
            if sp.get("resolved") or sp.get("story_complete") or any(c["stage"] == "ending" for c in chs):
                status = "resolved"
            else:
                status = "in_progress"
        elif is_visible:
            status = "unlocked"

        stories.append(
            {
                "number": num,
                "code": s["id"],
                "num_str": num_str,
                "title": s["title"],
                "category_id": s["category_id"],
                "summary": s["summary"],
                "source_motif": s.get("source_motif", ""),
                "timeline": s.get("timeline", ""),
                "status": status,
                "is_visible": is_visible,
                "is_published": is_published,
                "cover": cover,
                "chapters": chs,
                "total_pages": sum(c["page_count"] for c in chs),
            }
        )

    return {
        "title": setting["project"]["title"],
        "premise": setting["project"]["premise"],
        "world": {
            "school_name": setting["world_setting"]["school_name"],
            "original_institution_name": setting["world_setting"]["original_institution_name"],
            "location": setting["world_setting"]["location"],
            "background": setting["world_setting"]["background"],
            "town_future_background": setting["world_setting"]["town_future_background"],
            "nonexistent_club": "怪談研究社",
        },
        "cover_image": rel_hyaku("assets/神秘事件簿_封面.png"),
        "group_photo": rel_hyaku("404舊校舍探險合照.png"),
        "categories": setting["categories"],
        "stories": stories,
        "ordered_chapters": ordered_chapters,
        "published_count": sum(1 for s in stories if s["is_published"]),
        "total_chapter_count": len(ordered_chapters),
        "total_story_count": len(stories),
    }


def build_special_gallery():
    # Highlight frames from Christmas 28-shot project + walk home after school + stickers
    xmas_highlights = []
    preferred = [
        ("shot_01_master_anchor_front.png", "聖誕限定・正面主視覺"),
        ("shot_05.png", "聖誕企劃・場景 05"),
        ("shot_10.png", "聖誕企劃・場景 10"),
        ("shot_14_master_anchor_reverse.png", "聖誕限定・反打主視覺"),
        ("shot_20.png", "聖誕企劃・場景 20"),
        ("shot_28.png", "聖誕企劃・尾聲 28"),
    ]
    for fn, label in preferred:
        if os.path.exists(os.path.join(XMAS_DIR, fn)):
            xmas_highlights.append({"label": label, "src": f"media/christmas/{fn}"})

    walk_home = []
    wh_dir = os.path.join(DAILY_DIR, "output/video-20261202-walk-home-after-school")
    if os.path.exists(os.path.join(wh_dir, "start_frame.png")):
        walk_home.append(
            {
                "label": "放學後的黃昏街道：差點撞柱子的夏風",
                "src": rel_daily("output/video-20261202-walk-home-after-school/start_frame.png"),
            }
        )

    stickers = [
        {"id": f"S0{i}", "src": rel_daily(f"assets/stickers/S0{i}.jpg")}
        for i in range(1, 9)
        if os.path.exists(os.path.join(DAILY_DIR, f"assets/stickers/S0{i}.jpg"))
    ]

    return {
        "christmas": xmas_highlights,
        "walk_home": walk_home,
        "stickers": stickers,
    }


def build_suno_music():
    return {
        "profile_url": "https://suno.com/@robin640411",
        "handle": "@robin640411",
        "sound_core": "主旋律清楚、Bass 有旋律性、鍵盤負責延伸和聲色彩、鼓組負責節奏推進；由冬月、春花、夏風構成的三重和聲，與秋雪主唱形成頻率404最容易辨認的聲音。",
        "tracks": [
            {"no": "01", "title": "秋天的雪", "mood": "City Pop · 旋律系", "note": "秋雪代表意象・清亮吉他與夜風旋律"},
            {"no": "02", "title": "冬天的月", "mood": "抒情 · 低音線條", "note": "冬月代表意象・沉穩貝斯與冬夜月光"},
            {"no": "03", "title": "光影之間", "mood": "Dreamy · 和聲色彩", "note": "春花延伸和弦與午後光線感"},
            {"no": "04", "title": "聖誕限定", "mood": "冬日企劃 · 28鏡MV", "note": "對應聖誕28鏡視覺企劃主題曲"},
            {"no": "05", "title": "高嶺之花", "mood": "華麗 · 樂團編制", "note": "張力滿載的主副歌動態與三重和聲"},
            {"no": "06", "title": "我喜歡你", "mood": "青春告白 · 直球節奏", "note": "輕快推進的鼓點與清爽副歌"},
            {"no": "07", "title": "千年的詠嘆調", "mood": "戲劇 · 交響跨界", "note": "宏大氛圍與情緒層次編曲"},
            {"no": "08", "title": "豪情萬丈", "mood": "東方搖滾 · 高能量", "note": "爽快律動與高能量演奏"},
            {"no": "09", "title": "白馬王子救救我", "mood": "俏皮 · 流行搖滾", "note": "活潑節奏與趣味反差感"},
        ],
    }


def main():
    ensure_symlinks()
    data = {
        "band": {
            "name": "頻率404",
            "en_name": "FREQ 404",
            "tagline": "四個人的聲音不需要一樣，只要最後能落在同一首歌裡。",
            "subtitle": "春花 · 夏風 · 秋雪 · 冬月｜四季 × 風花雪月重新組合的四人女子樂團",
            "hero_image": rel_hyaku("404舊校舍探險合照.png"),
            "casebook_cover": rel_hyaku("assets/神秘事件簿_封面.png"),
            "offstage_routine": [
                {"phase": "排練前", "text": "冬月先確認器材與時間；春花做鍵盤與和聲檢查；夏風一定先敲幾下 Snare；秋雪最後才拿出「昨天又想到的新版本」。"},
                {"phase": "排練中", "text": "新歌先完整跑一遍再討論。夏風讓討論變成演奏，冬月列出結構問題，春花調整和聲光線，秋雪守住主旋律核心。"},
                {"phase": "排練後", "text": "早一點去咖啡廳或唱片行；晚一點就是便利商店、鹽酥雞或路邊小店。夏風發起宵夜，冬月提醒明天早八。"},
                {"phase": "404 碎片庫", "text": "秋雪丟句子與深夜 Demo，冬月標版本與結構，春花寫和弦與音色備註，夏風上傳節奏與過門 Fill。"},
            ],
        },
        "members": build_members(),
        "relationships": build_relationships(),
        "daily": build_daily_episodes(),
        "hyakumonogatari": build_hyakumonogatari(),
        "gallery": build_special_gallery(),
        "music": build_suno_music(),
    }

    out_js = os.path.join(DATA_DIR, "site-data.js")
    with open(out_js, "w", encoding="utf-8") as f:
        f.write("window.FREQ404_DATA = ")
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    print(f"Built {out_js}")
    print(f"  Members: {len(data['members'])}")
    print(f"  Daily episodes: {len(data['daily'])} (total pages: {sum(e['page_count'] for e in data['daily'])})")
    print(
        f"  Hyakumonogatari: {data['hyakumonogatari']['published_count']} published stories / "
        f"{data['hyakumonogatari']['total_chapter_count']} ordered chapters / "
        f"{data['hyakumonogatari']['total_story_count']} total index entries"
    )


if __name__ == "__main__":
    main()
