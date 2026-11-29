"""Generate the clean backdrop and toy sprites used by the animated hero canvas.

Source: public/images/elonas-toys.png (1344x672). Run with:
    python scripts/generate-hero-sprites.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "images" / "elonas-toys.png"
OUT_DIR = ROOT / "public" / "images" / "toys"
PLATE = ROOT / "public" / "images" / "elonas-toys-bg.png"

# (name, x0, y0, x1, y1) in source-image pixels.
TOYS = [
    ("blocks", 590, 159, 696, 263),
    ("boat", 713, 82, 857, 263),
    ("monkey", 829, 104, 984, 317),
    ("ball", 990, 157, 1104, 264),
    ("rabbit", 1070, 28, 1211, 319),
    ("car", 1194, 187, 1250, 264),
    ("dinosaur", 106, 386, 291, 574),
    ("duck", 271, 456, 389, 590),
    ("robot-dog", 329, 355, 514, 575),
    ("pig", 486, 457, 613, 577),
    ("tiger", 611, 390, 780, 574),
    ("giraffe", 762, 368, 925, 580),
    ("rings", 858, 373, 936, 526),
    ("frog", 925, 398, 1064, 576),
    ("horse", 1057, 337, 1190, 552),
    ("octopus", 1094, 457, 1250, 587),
]


def build_plate(source: np.ndarray, boxes: list[tuple[int, int, int, int]]) -> np.ndarray:
    """Replace toy boxes with their row-local background gradient."""
    plate = source.copy()
    h, w, _ = plate.shape
    marked = np.zeros((h, w), dtype=bool)
    for _, x0, y0, x1, y1 in boxes:
        marked[max(0, y0 - 3):min(h, y1 + 4), max(0, x0 - 3):min(w, x1 + 4)] = True

    for y in range(h):
        row = plate[y]
        bad = marked[y]
        good = ~bad
        x = 0
        while x < w:
            if not bad[x]:
                x += 1
                continue
            start = x
            while x < w and bad[x]:
                x += 1
            end = x  # exclusive
            left = start - 1
            right = end
            if left >= 0 and right < w:
                t = (np.arange(start, end) - left) / (right - left)
                row[start:end] = (
                    row[left][None, :] * (1 - t[:, None])
                    + row[right][None, :] * t[:, None]
                )
            elif left >= 0:
                row[start:end] = row[left]
            elif right < w:
                row[start:end] = row[right]
            else:
                row[start:end] = plate[y - 1, start:end] if y else row[start:end]
    return plate


def main() -> None:
    image = Image.open(SOURCE).convert("RGBA")
    source = np.asarray(image).copy()
    plate = build_plate(source, TOYS)
    Image.fromarray(plate).save(PLATE)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, x0, y0, x1, y1 in TOYS:
        pad = 5
        xa, ya, xb, yb = max(0, x0 - pad), max(0, y0 - pad), min(source.shape[1], x1 + pad), min(source.shape[0], y1 + pad)
        crop = source[ya:yb, xa:xb]
        bg = plate[ya:yb, xa:xb]
        diff = np.abs(crop[:, :, :3].astype(np.int16) - bg[:, :, :3].astype(np.int16)).max(axis=2)
        alpha = np.where(diff > 16, 255, 0).astype(np.uint8)
        alpha_image = Image.fromarray(alpha, "L").filter(ImageFilter.GaussianBlur(0.7))
        sprite = Image.fromarray(crop[:, :, :3], "RGB")
        sprite.putalpha(alpha_image)
        sprite.save(OUT_DIR / f"{name}.png")

    print(f"wrote {PLATE.relative_to(ROOT)} and {len(TOYS)} sprites to {OUT_DIR.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
