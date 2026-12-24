"""Contact sheet of stills for one or more scenes, without encoding video.
usage: python preview.py [width=960] [scenes=all|0,3,5] [times=0.4,1,2,3,4.2,7.9]
Writes previews/<scene>.png next to this file."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from PIL import Image
from engine import Ctx
from scenes import SCENES
W = int(sys.argv[1]) if len(sys.argv) > 1 else 960
which = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 and sys.argv[2] != 'all' else range(len(SCENES))
times = [float(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else [0.4, 1.0, 2.0, 3.0, 4.2, 7.9]
c = Ctx(W); os.makedirs(os.path.join(HERE, 'previews'), exist_ok=True)
for i in which:
    S = SCENES[i]; sc = S(c); ims = [sc.frame(t) for t in times]
    w, h = ims[0].size; rows = (len(ims) + 2) // 3
    sheet = Image.new('RGB', (w * 3 + 20, h * rows + 10 * (rows - 1)), (40, 40, 40))
    for k, im in enumerate(ims): sheet.paste(im, ((k % 3) * (w + 10), (k // 3) * (h + 10)))
    out = os.path.join(HERE, 'previews', f'{S.name}.png'); sheet.save(out); print(out)
