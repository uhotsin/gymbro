#!/usr/bin/env python3
"""Generate PWA icons for GymBro (dark bg + green dumbbell)."""
from PIL import Image, ImageDraw

BG = (13, 17, 23, 255)      # #0d1117
GREEN = (57, 211, 83, 255)  # #39d353


def draw_dumbbell(d, s):
    # bar
    d.rounded_rectangle([s * 0.18, s * 0.44, s * 0.82, s * 0.56], radius=s * 0.06, fill=GREEN)
    # plates (outer taller, inner shorter), mirrored
    for x in (0.24, 0.70):
        d.rounded_rectangle([s * x, s * 0.28, s * (x + 0.06), s * 0.72], radius=s * 0.03, fill=GREEN)
    for x in (0.33, 0.61):
        d.rounded_rectangle([s * x, s * 0.35, s * (x + 0.06), s * 0.65], radius=s * 0.03, fill=GREEN)


def icon(size, path):
    img = Image.new("RGBA", (size, size), BG)
    draw_dumbbell(ImageDraw.Draw(img), size)
    img.save(path)


if __name__ == "__main__":
    icon(512, "public/pwa-512x512.png")
    icon(192, "public/pwa-192x192.png")
    icon(180, "public/apple-touch-icon.png")
    print("icons written to public/")
