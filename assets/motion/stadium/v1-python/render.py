"""Render one scene at 8K and pipe to ffmpeg, writing an 8K and a 4K MP4 from the same frames.
usage: python3 render.py <scene index> [W=7680] [fps=30]"""
import sys, os, time, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import Ctx
from scenes import SCENES, T

i = int(sys.argv[1]); W = int(sys.argv[2]) if len(sys.argv) > 2 else 7680
FPS = int(sys.argv[3]) if len(sys.argv) > 3 else 30
OUT = os.environ.get('OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'))
os.makedirs(OUT, exist_ok=True)
c = Ctx(W); S = SCENES[i]; sc = S(c)
n = int(T * FPS)
base = f'{OUT}/lrhs-stadium-{S.name}'
cmd = ['ffmpeg', '-y', '-loglevel', 'warning', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{c.W}x{c.H}', '-r', str(FPS), '-i', '-',
       '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
       '-x264-params', 'threads=2:rc-lookahead=10:sync-lookahead=0',
       '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', f'{base}-8k.mp4']
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
t0 = time.time()
for k in range(n):
    im = sc.frame(k / FPS)
    p.stdin.write(im.tobytes())
    if k % 30 == 0: print(S.name, k, '/', n, round(time.time() - t0), 's', flush=True)
p.stdin.close(); p.wait()
assert p.returncode == 0, 'encoder failed'
del sc
r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'warning', '-i', f'{base}-8k.mp4', '-vf', 'scale=3840:2160:flags=lanczos',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', f'{base}-4k.mp4'])
assert r.returncode == 0, '4K encode failed'
print('DONE', S.name, round(time.time() - t0), 's', flush=True)
