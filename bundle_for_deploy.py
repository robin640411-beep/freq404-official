#!/usr/bin/env python3
"""
Bundle and WebP-optimize all images referenced by data/site-data.js into self-contained
ASCII paths under assets/, remove local symlinks, and update data/site-data.js for GitHub Pages.
"""
import hashlib
import json
import os
import shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

SITE_DIR = "/Users/robin/Documents/頻率404/official-site"
DATA_JS = os.path.join(SITE_DIR, "data/site-data.js")
ASSETS_DIR = os.path.join(SITE_DIR, "assets")
MEDIA_DIR = os.path.join(SITE_DIR, "media")


def make_clean_relpath(orig_rel: str) -> str:
    # Deterministic ASCII path so GitHub Pages never has Unicode URL issues
    h = hashlib.sha1(orig_rel.encode("utf-8")).hexdigest()[:12]
    if "hyaku-" in orig_rel:
        folder = "hyaku"
    elif "assets/characters" in orig_rel or "avatar-" in orig_rel:
        folder = "characters"
    elif "stickers" in orig_rel:
        folder = "stickers"
    elif "christmas" in orig_rel:
        folder = "christmas"
    elif "hyaku-root" in orig_rel:
        folder = "keyart"
    else:
        folder = "daily"
    return f"assets/{folder}/{h}.webp"


def convert_one(item):
    orig_rel, dest_rel = item
    src_abs = os.path.join(SITE_DIR, orig_rel)
    dst_abs = os.path.join(SITE_DIR, dest_rel)
    os.makedirs(os.path.dirname(dst_abs), exist_ok=True)

    is_chat = "/chat_" in orig_rel
    max_dim = 1400 if is_chat else 1600
    quality = 84 if is_chat else 82

    with Image.open(src_abs) as img:
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGB")
        w, h = img.size
        if max(w, h) > max_dim:
            scale = max_dim / float(max(w, h))
            img = img.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
        img.save(dst_abs, "WEBP", quality=quality, method=4)
    return os.path.getsize(dst_abs)


def main():
    with open(DATA_JS, "r", encoding="utf-8") as f:
        raw = f.read().split("window.FREQ404_DATA = ", 1)[1].rstrip().rstrip(";")
    data = json.loads(raw)

    mapping = {}

    def collect(obj):
        if isinstance(obj, dict):
            for v in obj.values():
                collect(v)
        elif isinstance(obj, list):
            for v in obj:
                collect(v)
        elif isinstance(obj, str) and obj.startswith("media/"):
            if obj not in mapping:
                mapping[obj] = make_clean_relpath(obj)

    collect(data)
    print(f"Optimizing {len(mapping)} images to WebP...")

    if os.path.exists(ASSETS_DIR):
        shutil.rmtree(ASSETS_DIR)
    os.makedirs(ASSETS_DIR, exist_ok=True)

    with ThreadPoolExecutor(max_workers=8) as ex:
        sizes = list(ex.map(convert_one, mapping.items()))

    total_mb = sum(sizes) / (1024 * 1024)
    print(f"Done! Total bundled assets size: {total_mb:.1f} MB")

    def replace(obj):
        if isinstance(obj, dict):
            return {k: replace(v) for k, v in obj.items()}
        if isinstance(obj, list):
            return [replace(v) for v in obj]
        if isinstance(obj, str) and obj in mapping:
            return mapping[obj]
        return obj

    new_data = replace(data)
    with open(DATA_JS, "w", encoding="utf-8") as f:
        f.write("window.FREQ404_DATA = ")
        json.dump(new_data, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    # Remove symlink media directory so git doesn't commit broken symlinks
    if os.path.exists(MEDIA_DIR):
        shutil.rmtree(MEDIA_DIR)

    # Create .nojekyll for GitHub Pages
    with open(os.path.join(SITE_DIR, ".nojekyll"), "w", encoding="utf-8") as f:
        f.write("")

    with open(os.path.join(SITE_DIR, ".gitignore"), "w", encoding="utf-8") as f:
        f.write(".DS_Store\n__pycache__/\nmedia/\n")

    print("Updated data/site-data.js, removed symlinks, added .nojekyll and .gitignore.")


if __name__ == "__main__":
    main()
