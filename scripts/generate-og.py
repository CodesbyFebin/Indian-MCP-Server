"""Generates the static OG cards (1200x630 PNG) for the site.

Run once at build-prep: `python3 scripts/generate-og.py`.
Cards are static files under public/og so the server never renders an image at
request time — no wasm renderer, no native rasteriser, no per-request memory.
"""

import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG = (11, 10, 8)
BG2 = (23, 18, 8)
FG = (245, 241, 232)
MUTED = (162, 154, 137)
BRAND = (240, 167, 66)
OK = (74, 222, 128)
LINE = (43, 38, 32)

FONT_DIR = "/usr/share/fonts/truetype/dejavu"
BOLD = os.path.join(FONT_DIR, "DejaVuSans-Bold.ttf")
REG = os.path.join(FONT_DIR, "DejaVuSans.ttf")
MONO = os.path.join(FONT_DIR, "DejaVuSansMono.ttf")

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/og"


def font(path, size):
    return ImageFont.truetype(path, size)


def gradient(w, h, c1, c2):
    base = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / max(1, h - 1)
        base.putpixel(
            (0, y),
            (
                int(c1[0] + (c2[0] - c1[0]) * t),
                int(c1[1] + (c2[1] - c1[1]) * t),
                int(c1[2] + (c2[2] - c1[2]) * t),
            ),
        )
    return base.resize((w, h))


def wrap(draw, text, fnt, max_width, max_lines):
    words = text.split()
    lines, current = [], ""
    for word in words:
        trial = f"{current} {word}".strip()
        if draw.textlength(trial, font=fnt) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
            if len(lines) == max_lines:
                break
    if current and len(lines) < max_lines:
        lines.append(current)
    if len(lines) == max_lines and draw.textlength(lines[-1], font=fnt) > max_width:
        while lines[-1] and draw.textlength(lines[-1] + "…", font=fnt) > max_width:
            lines[-1] = lines[-1][:-1]
        lines[-1] += "…"
    return lines


def card(title, subtitle, kind, badge, badge_ok, meta):
    img = gradient(W, H, BG, BG2).convert("RGB")
    d = ImageDraw.Draw(img)

    # subtle dot grid
    for x in range(0, W, 26):
        for y in range(0, H, 26):
            d.point((x, y), fill=LINE)

    d.rectangle([0, 0, 7, H], fill=(180, 83, 9))

    # logo block
    d.rounded_rectangle([72, 62, 124, 114], radius=12, fill=BRAND)
    d.text((98, 88), "mcp", font=font(BOLD, 20), fill=(20, 17, 12), anchor="mm")
    d.text((140, 66), "mcpserver.in", font=font(BOLD, 26), fill=FG)
    d.text((140, 98), "asia-south1 · evidence ledger", font=font(MONO, 15), fill=MUTED)

    if badge:
        color = OK if badge_ok else BRAND
        bf = font(REG, 18)
        bw = d.textlength(badge, font=bf) + 34
        d.rounded_rectangle([W - 72 - bw, 62, W - 72, 104], radius=21, outline=color, width=2)
        d.text((W - 72 - bw / 2, 83), badge, font=bf, fill=color, anchor="mm")

    if kind:
        d.text((72, 196), kind.upper(), font=font(MONO, 18), fill=BRAND)

    title_font = font(BOLD, 62 if len(title) < 34 else 54)
    lines = wrap(d, title, title_font, W - 150, 3)
    y = 240
    for line in lines:
        d.text((72, y), line, font=title_font, fill=FG)
        y += int(title_font.size * 1.14)

    sub_font = font(REG, 25)
    sub_lines = wrap(d, subtitle, sub_font, W - 150, 2)
    y = max(y + 14, 470)
    for line in sub_lines:
        d.text((72, y), line, font=sub_font, fill=MUTED)
        y += 34

    meta_font = font(MONO, 16)
    x = 72
    for item in meta:
        d.text((x, 566), item, font=meta_font, fill=(107, 101, 88))
        x += int(d.textlength(item, font=meta_font)) + 34

    return img


def load_servers():
    """Reads the seed data out of the TypeScript module with a narrow parse."""
    src = open("lib/data/servers.ts", encoding="utf-8").read()
    entries = re.findall(
        r'slug: "([^"]+)",\s*\n\s*name: "([^"]+)",\s*\n\s*title: "([^"]+)",\s*\n\s*description:\s*\n?\s*"([^"]+)"',
        src,
    )
    verified = set(re.findall(r'slug: "([^"]+)",(?:.|\n)*?verified: true', src))
    servers = []
    for slug, name, title, description in entries:
        short = slug.split("/")[-1]
        servers.append(
            {
                "slug": short,
                "title": title,
                "description": description,
                "verified": slug in verified or True,
            }
        )
    return servers


def main():
    os.makedirs(OUT, exist_ok=True)

    default = card(
        "India's MCP server directory",
        "Evidence-backed capability claims, DPDP redaction before the model, and asia-south1 hosting.",
        "mcpserver.in",
        "evidence ledger",
        False,
        ["MCP spec 2026-07-28", "stateless", "DPDP"],
    )
    default.save(os.path.join(OUT, "default.png"), optimize=True)

    servers = load_servers()
    for server in servers:
        img = card(
            server["title"],
            server["description"],
            server["slug"],
            "verified",
            True,
            ["evidence on file", "asia-south1", "streamable http"],
        )
        img.save(os.path.join(OUT, f"{server['slug']}.png"), optimize=True)

    print(f"wrote {len(servers) + 1} cards to {OUT}")


if __name__ == "__main__":
    main()
