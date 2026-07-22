from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFont


def make_icon(size: int, target: Path) -> None:
    image = Image.new("RGB", (size, size), "#10221b")
    draw = ImageDraw.Draw(image)
    inset = int(size * 0.12)
    draw.rounded_rectangle(
        (inset, inset, size - inset, size - inset),
        radius=int(size * 0.18),
        fill="#d7ff52",
    )
    try:
        font = ImageFont.truetype("arialbd.ttf", int(size * 0.52))
    except OSError:
        font = ImageFont.load_default()
    text = "E"
    box = draw.textbbox((0, 0), text, font=font)
    x = (size - (box[2] - box[0])) / 2
    y = (size - (box[3] - box[1])) / 2 - box[1]
    draw.text((x, y), text, font=font, fill="#10221b")
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target, "PNG", optimize=True)


if __name__ == "__main__":
    out_dir = Path(sys.argv[1])
    for icon_size in (192, 512):
        make_icon(icon_size, out_dir / f"icon-{icon_size}.png")
