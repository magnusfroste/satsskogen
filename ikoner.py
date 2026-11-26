#!/usr/bin/env python3
"""Ikoner och manifest för Satsskogen – ritade i kod, inga tredjepartsbilder.
Motivet: en mening som tre ordstreck, det mittersta markerat i blått."""
from PIL import Image, ImageDraw
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")

PAPPER = "#FBF7EF"
INK = "#22302F"
BLA = "#2F5D8A"


def ikon(size, bakgrund=PAPPER):
    im = Image.new("RGBA", (size, size), bakgrund)
    d = ImageDraw.Draw(im)
    s = size
    # pappersark
    m = 0.13 * s
    r = 0.10 * s
    d.rounded_rectangle([m, m, s - m, s - m], radius=r, fill="#FFFFFF", outline="#E2D8C4",
                        width=max(2, int(s * 0.025)))
    # tre ordstreck, det mittersta markerat
    h = 0.10 * s
    y1 = 0.32 * s
    y2 = 0.45 * s
    y3 = 0.58 * s
    d.rounded_rectangle([0.24 * s, y1, 0.62 * s, y1 + h], radius=h / 2, fill=INK)
    d.rounded_rectangle([0.24 * s - 0.03 * s, y2 - 0.035 * s, 0.70 * s, y2 + h + 0.035 * s],
                        radius=(h + 0.07 * s) / 2, fill=BLA)
    d.rounded_rectangle([0.27 * s, y2, 0.52 * s, y2 + h], radius=h / 2, fill="#FFFFFF")
    d.rounded_rectangle([0.52 * s, y3, 0.76 * s, y3 + h], radius=h / 2, fill=INK)
    return im


for namn, storlek in [("favicon-48.png", 48), ("icon-192.png", 192),
                      ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
    ikon(storlek).save(os.path.join(PUB, namn))

for storlek in (192, 512):
    im = ikon(storlek)
    kant = Image.new("RGBA", (int(storlek * 1.25), int(storlek * 1.25)), PAPPER)
    kant.paste(im, (int(storlek * 0.125), int(storlek * 0.125)))
    kant.save(os.path.join(PUB, "icon-maskable-%d.png" % storlek))

open(os.path.join(PUB, "favicon.svg"), "w", encoding="utf-8").write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">\n'
    '<rect width="100" height="100" rx="16" fill="#FBF7EF"/>\n'
    '<rect x="13" y="13" width="74" height="74" rx="10" fill="#fff" stroke="#E2D8C4" stroke-width="2.5"/>\n'
    '<rect x="24" y="32" width="38" height="10" rx="5" fill="#22302F"/>\n'
    '<rect x="21" y="41.5" width="49" height="17" rx="8.5" fill="#2F5D8A"/>\n'
    '<rect x="27" y="45" width="25" height="10" rx="5" fill="#fff"/>\n'
    '<rect x="52" y="58" width="24" height="10" rx="5" fill="#22302F"/>\n'
    '</svg>')

manifest = {
    "name": "Satsskogen – satsdelar i svenska",
    "short_name": "Satsskogen",
    "start_url": "./",
    "display": "standalone",
    "background_color": PAPPER,
    "theme_color": PAPPER,
    "lang": "sv",
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
}
with open(os.path.join(PUB, "site.webmanifest"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)
print("ikoner och manifest skrivna")