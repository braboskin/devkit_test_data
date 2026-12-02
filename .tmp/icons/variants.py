"""Варианты монохромной иконки Atlas для выбора владельцем."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

DARK_BG = (7, 8, 10)
LIGHT_BG = (247, 248, 250)
DARK_FG = (7, 8, 10)
LIGHT_FG = (238, 241, 245)
SS = 4


def draw_globe(
    size: int,
    bg: tuple[int, int, int] | Image.Image,
    fg: tuple[int, int, int],
    outer: float = 0.28,
    stroke_ratio: float = 0.053,
) -> Image.Image:
    canvas = size * SS
    cx = cy = canvas / 2
    stroke = stroke_ratio * canvas
    r_outer = outer * canvas
    r = r_outer - stroke / 2
    rx = r * 4.3 / 8.6

    if isinstance(bg, Image.Image):
        image = bg.resize((canvas, canvas), Image.Resampling.BILINEAR)
    else:
        image = Image.new("RGB", (canvas, canvas), bg)
    draw = ImageDraw.Draw(image)

    def ring(box_rx: float, box_ry: float) -> None:
        draw.ellipse(
            [cx - box_rx, cy - box_ry, cx + box_rx, cy + box_ry],
            outline=fg,
            width=round(stroke),
        )

    ring(r + stroke / 2, r + stroke / 2)
    ring(rx + stroke / 2, r + stroke / 2)
    draw.line([(cx - r, cy), (cx + r, cy)], fill=fg, width=round(stroke))
    cap = stroke / 2
    for x in (cx - r, cx + r):
        draw.ellipse([x - cap, cy - cap, x + cap, cy + cap], fill=fg)
    return image.resize((size, size), Image.Resampling.LANCZOS)


def gradient(size: int) -> Image.Image:
    """Мягкий вертикальный градиент #10141a → #050607."""
    image = Image.new("RGB", (size, size))
    top, bottom = (16, 20, 26), (5, 6, 7)
    draw = ImageDraw.Draw(image)
    for y in range(size):
        t = y / (size - 1)
        color = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        draw.line([(0, y), (size, y)], fill=color)
    return image


def tab_strip(icons: list[Image.Image]) -> Image.Image:
    """Полоса иконок 32px на светлом и тёмном фоне вкладки."""
    tile = 64
    sheet = Image.new("RGB", (tile * len(icons), tile * 2), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([0, tile, sheet.width, sheet.height], fill=(32, 33, 36))
    for row, background in ((0, None), (1, None)):
        for col, icon in enumerate(icons):
            small = icon.resize((32, 32), Image.Resampling.LANCZOS)
            sheet.paste(small, (col * tile + 16, row * tile + 16))
    return sheet


def main() -> None:
    out = Path(__file__).with_name("variants")
    out.mkdir(exist_ok=True)

    variants: dict[str, Image.Image] = {
        "1-dark": draw_globe(512, DARK_BG, LIGHT_FG),
        "2-light": draw_globe(512, LIGHT_BG, DARK_FG),
        "3-dark-small": draw_globe(512, DARK_BG, LIGHT_FG, outer=0.24, stroke_ratio=0.048),
        "4-dark-gradient": draw_globe(512, gradient(512), LIGHT_FG),
    }
    for name, icon in variants.items():
        icon.save(out / f"{name}.png", optimize=True)
    tab_strip(list(variants.values())).save(out / "tabs.png", optimize=True)
    print("ok", out)


if __name__ == "__main__":
    main()
