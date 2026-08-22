from PIL import Image
import numpy as np
import base64
import os

def make_transparent_light(img):
    img = img.convert('RGBA')
    arr = np.array(img, dtype=np.float32)
    diff = 255 - np.minimum.reduce([arr[:,:,0], arr[:,:,1], arr[:,:,2]])
    alpha = np.clip((diff - 4) / 16.0 * 255.0, 0, 255)
    arr[:,:,3] = alpha
    return Image.fromarray(arr.astype(np.uint8))

def make_transparent_dark(img):
    img = img.convert('RGBA')
    arr = np.array(img, dtype=np.float32)
    bg = np.array([5.0, 16.0, 32.0])
    dist = np.sqrt(np.sum((arr[:,:,:3] - bg)**2, axis=2))
    alpha = np.clip((dist - 6) / 20.0 * 255.0, 0, 255)
    arr[:,:,3] = alpha
    return Image.fromarray(arr.astype(np.uint8))

# Process Light
logo_l = Image.open('public/miran-logo-light.png')
make_transparent_light(logo_l).save('public/miran-logo-light-trans.png')

mark_l = Image.open('public/miran-mark-light.png')
make_transparent_light(mark_l).save('public/miran-mark-light-trans.png')

tag_l = Image.open('public/miran-tagline-light.png')
make_transparent_light(tag_l).save('public/miran-tagline-light-trans.png')

# Process Dark
logo_d = Image.open('public/miran-logo-dark.png')
make_transparent_dark(logo_d).save('public/miran-logo-dark-trans.png')

mark_d = Image.open('public/miran-mark-dark.png')
make_transparent_dark(mark_d).save('public/miran-mark-dark-trans.png')

tag_d = Image.open('public/miran-tagline-dark.png')
make_transparent_dark(tag_d).save('public/miran-tagline-dark-trans.png')

def to_b64(p):
    with open(p, 'rb') as f:
        return 'data:image/png;base64,' + base64.b64encode(f.read()).decode('utf-8')

b64_logo_l = to_b64('public/miran-logo-light-trans.png')
b64_logo_d = to_b64('public/miran-logo-dark-trans.png')
b64_mark_l = to_b64('public/miran-mark-light-trans.png')
b64_mark_d = to_b64('public/miran-mark-dark-trans.png')
b64_tag_l = to_b64('public/miran-tagline-light-trans.png')
b64_tag_d = to_b64('public/miran-tagline-dark-trans.png')

lines = [
    '// Exact pixel-perfect MIRAN Brand Assets from user master artwork',
    'export const MIRAN_ASSETS = {',
    f'  logoLight: "{b64_logo_l}",',
    f'  logoDark: "{b64_logo_d}",',
    f'  markLight: "{b64_mark_l}",',
    f'  markDark: "{b64_mark_d}",',
    f'  taglineLight: "{b64_tag_l}",',
    f'  taglineDark: "{b64_tag_d}"',
    '};',
    ''
]

with open('src/config/miranLogoAssets.ts', 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))

print('Generated src/config/miranLogoAssets.ts successfully! Size:', os.path.getsize('src/config/miranLogoAssets.ts'))
