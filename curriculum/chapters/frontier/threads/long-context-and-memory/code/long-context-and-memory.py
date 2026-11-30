from math import cos, pi, sin

omega = 2 * pi / 64
for scale in (1, 2, 4):
    adjacent = 2 * abs(sin(omega / (2 * scale)))
    scores = [cos(distance * omega / scale) for distance in (0, 16, 32, 64, 128)]
    print(f"scale={scale}  adjacent chord={adjacent:.4f}  "
          + "  ".join(f"{score:+.2f}" for score in scores))

# scale=1  adjacent chord=0.0981  +1.00  +0.00  -1.00  +1.00  +1.00
# scale=2  adjacent chord=0.0491  +1.00  +0.71  +0.00  -1.00  +1.00
# scale=4  adjacent chord=0.0245  +1.00  +0.92  +0.71  +0.00  -1.00
