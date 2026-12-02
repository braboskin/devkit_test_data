"""Прототип монохромной иконки Atlas: белый глобус на почти чёрном фоне.

Геометрия повторяет логотип из web/src/app/AppShell.tsx (viewBox 24):
circle r=8.6, горизонталь, ellipse rx=4.3/ry=8.6, stroke 1.8, круглые окончания.
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

BG = (7, 8, 10)  # --bg0 тёмной темы
FG = (238, 241, 245)  # --text тёмной темы
SS = 4  # суперсэмплинг

# Доли от стороны иконки: внешний радиус знака и толщина штриха.
OUTER = 0.28
STROKE = 0.053


def draw_icon(size: int) -> Image.Image:
    canvas = size * SS
    cx = cy = canvas / 2
    stroke = STROKE * canvas
    outer = OUTER * canvas
    r = outer - stroke / 2
    rx = r * 4.3 / 8.6

    image = Image.new("RGB", (canvas, canvas), BG)
    draw = ImageDraw.Draw(image)

    def ellipse(box_rx: float, box_ry: float) -> None:
        draw.ellipse(
            [cx - box_rx, cy - box_ry, cx + box_rx, cy + box_ry],
            outline=FG,
            width=round(stroke),
        )

    # Круг глобуса и меридиан.
    ellipse(r + stroke / 2, r + stroke / 2)
    ellipse(rx + stroke / 2, r + stroke / 2)
    # Экватор с круглыми окончаниями.
    draw.line([(cx - r, cy), (cx + r, cy)], fill=FG, width=round(stroke))
    cap = stroke / 2
    for x in (cx - r, cx + r):
        draw.ellipse([x - cap, cy - cap, x + cap, cy + cap], fill=FG)

    return image.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    out = Path(__file__).with_name("preview")
    out.mkdir(exist_ok=True)
    for size in (512, 192, 32):
        image = draw_icon(size)
        image.save(out / f"icon-{size}.png", optimize=True)
    # Уменьшенная копия 512 для вкладки на светлом и тёмном фоне.
    icon = draw_icon(512)
    icon.resize((32, 32), Image.Resampling.LANCZOS).save(out / "tab-32.png")
    print("ok", out)


if __name__ == "__main__":
    main()
