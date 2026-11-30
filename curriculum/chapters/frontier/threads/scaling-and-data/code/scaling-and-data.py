unique = 64
for epochs in (1, 2, 4, 8, 16):
    raw = unique * epochs
    effective = unique * sum(0.5**i for i in range(epochs))
    fresh_term = (unique / raw)**0.5
    repeat_term = (unique / effective)**0.5
    print(f"passes={epochs:2d}  raw={raw:4d}  effective={effective:6.2f}  "
          f"fresh={fresh_term:.3f}  repeat={repeat_term:.3f}")

# passes= 1  raw=  64  effective= 64.00  fresh=1.000  repeat=1.000
# passes= 2  raw= 128  effective= 96.00  fresh=0.707  repeat=0.816
# passes= 4  raw= 256  effective=120.00  fresh=0.500  repeat=0.730
# passes= 8  raw= 512  effective=127.50  fresh=0.354  repeat=0.708
# passes=16  raw=1024  effective=128.00  fresh=0.250  repeat=0.707
