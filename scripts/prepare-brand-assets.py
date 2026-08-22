#!/usr/bin/env python3
"""
Prepares theme-aware NAYAR brand assets.

The source PNG assets shipped with the app have solid backgrounds:
  - nayar_symbol.png  -> dark-navy/teal logo on a WHITE rectangle
  - nayar_full_lockup.png -> dark-navy logo on a WHITE rectangle
  - nayar_banner.png  -> dark-navy/teal logo on a TRANSPARENT background

This script produces:
  - nayar_symbol_transparent.png  (original colours, white bg removed)
  - nayar_symbol_white.png        (white silhouette, transparent bg)
  - nayar_banner_white.png        (white version of the transparent banner)

Run:  python3 scripts/prepare-brand-assets.py
"""
from pathlib import Path
from PIL import Image

BRAND_DIR = Path('src/assets/brand')


def alpha_mask_from_white_bg(im: Image.Image) -> Image.Image:
    """Return an alpha channel that removes a near-white background."""
    r, g, b = im.convert('RGB').split()
    px_r, px_g, px_b = r.load(), g.load(), b.load()
    w, h = im.size
    alpha = Image.new('L', (w, h), 255)
    px_a = alpha.load()
    for y in range(h):
        for x in range(w):
            red, green, blue = px_r[x, y], px_g[x, y], px_b[x, y]
            min_ch = min(red, green, blue)
            # Pure white -> transparent, coloured ink -> opaque, edge -> fade
            a = 255 - min_ch
            if a < 32:
                a = 0
            px_a[x, y] = a
    return alpha


def to_transparent(im: Image.Image, alpha: Image.Image) -> Image.Image:
    rgba = im.convert('RGBA')
    rgba.putalpha(alpha)
    return rgba


def to_white(im: Image.Image, alpha: Image.Image) -> Image.Image:
    w, h = im.size
    white = Image.new('RGBA', (w, h), (255, 255, 255, 0))
    px_w = white.load()
    px_a = alpha.load()
    for y in range(h):
        for x in range(w):
            a = px_a[x, y]
            if a > 0:
                px_w[x, y] = (255, 255, 255, a)
    return white


def main() -> None:
    symbol = Image.open(BRAND_DIR / 'nayar_symbol.png')
    symbol_alpha = alpha_mask_from_white_bg(symbol)
    to_transparent(symbol, symbol_alpha).save(BRAND_DIR / 'nayar_symbol_transparent.png')
    to_white(symbol, symbol_alpha).save(BRAND_DIR / 'nayar_symbol_white.png')
    print('wrote nayar_symbol_transparent.png, nayar_symbol_white.png')

    banner = Image.open(BRAND_DIR / 'nayar_banner.png')
    to_white(banner, banner.split()[3]).save(BRAND_DIR / 'nayar_banner_white.png')
    print('wrote nayar_banner_white.png')


if __name__ == '__main__':
    main()
