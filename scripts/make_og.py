#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""NoticeWatch 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (47, 107, 82)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


def icons() -> None:
    # 두 장의 문서와 그 사이의 차이선
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="NoticeWatch">\n'
        '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
        '<rect x="10" y="15" width="18" height="34" rx="3" fill="#f6f3e9"/>\n'
        '<rect x="36" y="15" width="18" height="34" rx="3" fill="#f6f3e9"/>\n'
        '<rect x="30" y="15" width="4" height="34" rx="2" fill="#c45c3a"/>\n'
        '<rect x="14" y="22" width="10" height="2.4" rx="1" fill="#22304d"/>\n'
        '<rect x="14" y="28" width="10" height="2.4" rx="1" fill="#22304d"/>\n'
        '<rect x="40" y="22" width="10" height="2.4" rx="1" fill="#22304d"/>\n'
        '<rect x="40" y="34" width="10" height="2.4" rx="1" fill="#22304d"/>\n'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(13 * s), fill=NAVY)
        d.rounded_rectangle([10 * s, 15 * s, 28 * s, 49 * s], radius=3 * s, fill=(246, 243, 233))
        d.rounded_rectangle([36 * s, 15 * s, 54 * s, 49 * s], radius=3 * s, fill=(246, 243, 233))
        d.rounded_rectangle([30 * s, 15 * s, 34 * s, 49 * s], radius=2 * s, fill=(196, 92, 58))
        for x, y in [(14, 22), (14, 28), (40, 22), (40, 34)]:
            d.rounded_rectangle([x * s, y * s, (x + 10) * s, (y + 2.4) * s], radius=s, fill=NAVY)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rounded_rectangle([74, 62, 92, 100], radius=3, fill=(246, 243, 233))
    d.rounded_rectangle([90, 62, 108, 100], radius=3, fill=(246, 243, 233))
    d.rectangle([88, 62, 90, 100], fill=(196, 92, 58))
    d.text((136, 58), "NoticeWatch", font=serif_b(40), fill=INK)
    d.text((138, 104), "처리방침 신구 대조 · privacy notice diff", font=sans(19), fill=MUT)

    d.text((64, 168), "두 판을 겹쳐 놓으면,", font=serif_b(56), fill=INK)
    d.text((64, 238), "빠진 조항이 보인다", font=serif_b(56), fill=INK)
    d.text((64, 330), "조항을 맞대고 · 바뀐 문장과 빠진 법정 항목을 표시하고", font=sans(23), fill=INK2)
    d.text((64, 366), "강화·완화 방향까지 한 표에 남깁니다.", font=sans(23), fill=INK2)

    d.rounded_rectangle([792, 150, 1136, 470], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((824, 176), "표본 · 한빛기록원 2025 → 2026", font=sans_b(19), fill=INK)
    d.rounded_rectangle([824, 214, 900, 292], radius=12, fill=(248, 231, 224), outline=(161, 63, 38), width=2)
    d.text((846, 232), "D", font=serif_b(40), fill=SIGNAL)
    d.text((920, 222), "68.3", font=serif_b(56), fill=NAVY)
    d.text((1052, 252), "/ 100", font=mono(22), fill=FAINT)
    y = 318
    for label, v, color in [("보유 기간 3년→5년", "강화", SIGNAL), ("제3자 제공 조항", "삭제", SIGNAL), ("보호책임자 조항", "삭제", SIGNAL)]:
        d.text((824, y), label, font=sans(19), fill=INK2)
        d.text((1042, y), v, font=sans_b(19), fill=color)
        d.line([824, y + 34, 1106, y + 34], fill=RULE, width=1)
        y += 48
    d.text((64, 536), "changgi.github.io/noticewatch · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
