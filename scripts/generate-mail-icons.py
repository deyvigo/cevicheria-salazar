#!/usr/bin/env python3
"""Rasterizes the order-status email icons (Gmail and Outlook do not render SVG). macOS only: uses qlmanage and Pillow."""
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageOps

OUT = Path(__file__).resolve().parent.parent / "backend/src/main/resources/mail/icons"

ICONS = {
    "received": '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    "confirmed": '<path d="M20 6 9 17l-5-5"/>',
    "preparing": '<path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"/><path d="M6 17h12"/>',
    "pickup": '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    "delivery": '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    "done": '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
}
# state: (circle fill, stroke)
STATES = {"done": ("#ffdfc2", "#9c4208"), "current": ("#f0883a", "#1f2a33"), "pending": ("#eef1f3", "#8a98a2")}

# qlmanage only draws the SVG at full size when its width equals the thumbnail size, so render big and shrink
RENDER = 288
SIZE = 96

OUT.mkdir(parents=True, exist_ok=True)


def render(tmp: Path, name: str, svg_body: str) -> Image.Image:
    svg = tmp / f"{name}.svg"
    svg.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="{RENDER}" height="{RENDER}">{svg_body}</svg>'
    )
    subprocess.run(["qlmanage", "-t", "-s", str(RENDER), "-o", str(tmp), str(svg)], check=True, capture_output=True)
    return Image.open(tmp / f"{svg.name}.png").convert("RGB").resize((SIZE, SIZE), Image.LANCZOS)


with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp)
    # qlmanage always paints an opaque background, so the circle's transparency comes from a separate black-on-white mask
    mask = ImageOps.invert(
        render(tmp, "mask", '<rect width="96" height="96" fill="#ffffff"/><circle cx="48" cy="48" r="48" fill="#000000"/>').convert("L")
    )
    for name, body in ICONS.items():
        for state, (fill, stroke) in STATES.items():
            # The background is the circle's own color, so the antialiased edge never blends with white
            image = render(
                tmp,
                f"{name}-{state}",
                f'<rect width="96" height="96" fill="{fill}"/>'
                f'<g transform="translate(24 24) scale(2)" fill="none" stroke="{stroke}" stroke-width="2" '
                f'stroke-linecap="round" stroke-linejoin="round">{body}</g>',
            )
            image.putalpha(mask)
            image.save(OUT / f"{name}-{state}.png", optimize=True)
