"""Pack generated renders into transparent PNG atlases used by the build."""
from PIL import Image
from collections import deque
from pathlib import Path

SRC = Path('/opt/cursor/artifacts/assets')
OUT = Path(__file__).resolve().parents[1] / 'art'


def flood_key(im, thresh=36):
    im = im.convert('RGBA')
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()

    def dark(x, y):
        r, g, b, a = px[x, y]
        return max(r, g, b) <= thresh

    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not dark(x, y):
            continue
        px[x, y] = (0, 0, 0, 0)
        if x:
            q.append((x - 1, y))
        if x + 1 < w:
            q.append((x + 1, y))
        if y:
            q.append((x, y - 1))
        if y + 1 < h:
            q.append((x, y + 1))
    return im


def erase_chest_hearts(sheet):
    px = sheet.load()
    w, h = sheet.size
    cw, ch = w // 4, h // 4
    for row in range(4):
        for col in range(4):
            x0, y0 = col * cw, row * ch
            for y in range(y0 + int(ch * 0.28), y0 + int(ch * 0.52)):
                for x in range(x0 + int(cw * 0.38), x0 + int(cw * 0.68)):
                    r, g, b, a = px[x, y]
                    if a < 20:
                        continue
                    if r > 150 and 40 < g < 150 and b < 90 and r > g + 30:
                        px[x, y] = (196, 202, 210, a)
    return sheet


def cut(im, box):
    return im.crop(box)


def fit(frame, cell, bottom=True):
    canvas = Image.new('RGBA', (cell, cell), (0, 0, 0, 0))
    frame = frame.convert('RGBA')
    box = frame.split()[-1].getbbox()
    if box:
        frame = frame.crop(box)
    scale = min((cell - 10) / frame.width, (cell - 10) / frame.height)
    frame = frame.resize((max(1, int(frame.width * scale)), max(1, int(frame.height * scale))), Image.Resampling.LANCZOS)
    x = (cell - frame.width) // 2
    y = cell - frame.height - 4 if bottom else (cell - frame.height) // 2
    canvas.paste(frame, (x, y), frame)
    return canvas


def grid(frames, cols, cell):
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * cell, rows * cell), (0, 0, 0, 0))
    for i, frame in enumerate(frames):
        sheet.paste(frame, ((i % cols) * cell, (i // cols) * cell), frame)
    return sheet


def main():
    hero = erase_chest_hearts(flood_key(Image.open(SRC / 'chengxin_sheet2.jpg')))
    hero.save(OUT / 'chengxin.png')

    flood_key(Image.open(SRC / 'qiao_sheet.jpg')).save(OUT / 'qiao.png')
    flood_key(Image.open(SRC / 'xiao_sheet.jpg')).save(OUT / 'xiao.png')

    minions = flood_key(Image.open(SRC / 'minions_sheet.jpg'))
    guard = flood_key(Image.open(SRC / 'guard_sheet.jpg'))
    mw, mh = minions.size
    cw, ch = mw // 5, mh // 2
    frames = []
    for row in range(2):
        for col in range(4):
            frames.append(fit(minions.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch)), 300))
    # Insert guard idle/attack as the fifth column after the first four pairs are laid out below.
    idle = [fit(minions.crop((col * cw, 0, (col + 1) * cw, ch)), 300) for col in range(4)]
    attack = [fit(minions.crop((col * cw, ch, (col + 1) * cw, mh)), 300) for col in range(4)]
    idle.append(fit(cut(guard, (70, 70, 500, 660)), 300))
    attack.append(fit(cut(guard, (860, 10, 1260, 700)), 300))
    grid(idle + attack, 5, 300).save(OUT / 'raiders.png')

    rabbits = flood_key(Image.open(SRC / 'rabbits_sheet.jpg'))
    props = flood_key(Image.open(SRC / 'props_sheet.jpg'))
    bunnies = [
        cut(rabbits, (120, 40, 400, 400)),
        cut(rabbits, (450, 0, 850, 390)),
        cut(rabbits, (860, 0, 1220, 390)),
        cut(rabbits, (40, 390, 430, 700)),
        cut(rabbits, (470, 430, 760, 690)),
        cut(rabbits, (880, 390, 1240, 700)),
        cut(props, (20, 70, 470, 620)),
        cut(props, (470, 70, 910, 620)),
        cut(props, (900, 250, 1260, 680)),
    ]
    grid([fit(f, 320) for f in bunnies], 3, 320).save(OUT / 'bunnies.png')

    Image.open(SRC / 'portraits.jpg').convert('RGBA').save(OUT / 'faces.png')
    Image.open(SRC / 'farm_sky.jpg').convert('RGB').save(OUT / 'farm.png')
    flood_key(Image.open(SRC / 'farm_road.jpg'), 28).save(OUT / 'cart.png')
    for name in ('chengxin', 'qiao', 'xiao', 'raiders', 'bunnies', 'faces', 'farm', 'cart'):
        im = Image.open(OUT / f'{name}.png')
        print(name, im.size, im.mode)


if __name__ == '__main__':
    main()
