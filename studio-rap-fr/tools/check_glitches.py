"""Find single broken frames in a rendered video.

A broken frame differs strongly from the frame before AND the frame after,
while those two neighbours look alike (fast but smooth motion is not flagged).
Usage: python check_glitches.py video.mp4   (needs numpy)
"""
import subprocess
import sys

import numpy as np

W, H = 135, 240
raw = subprocess.run(
    ["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-an", "-vf", f"scale={W}:{H},gblur=sigma=1.5",
     "-pix_fmt", "gray", "-f", "rawvideo", "-"],
    capture_output=True,
    check=True,
).stdout
f = np.frombuffer(raw, dtype=np.uint8).reshape(-1, H, W).astype(np.float32)
d1 = np.abs(f[1:] - f[:-1]).mean(axis=(1, 2))  # frame i+1 vs i
d2 = np.abs(f[2:] - f[:-2]).mean(axis=(1, 2))  # frame i+2 vs i
bad = [i + 1 for i in range(len(d2)) if d1[i] > 3 and d1[i + 1] > 3 and d2[i] < 0.35 * min(d1[i], d1[i + 1])]
print(f"{len(f)} frames checked, {len(bad)} broken frame(s)")
if bad:
    print("at seconds:", ", ".join(f"{i / 30:.2f}" for i in bad[:40]))
