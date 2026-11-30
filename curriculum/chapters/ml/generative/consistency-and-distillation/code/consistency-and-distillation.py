from math import exp

starts = [-2, -1, 1, 2]
for steps in (2, 4, 8, 16):
    def teacher(x):
        for _ in range(steps):
            x -= x / steps
        return x
    slope = sum(x*teacher(x) for x in starts) / sum(x*x for x in starts)
    paired = abs(teacher(3) - slope*3)
    exact = abs(slope*3 - exp(-1)*3)
    print(f"teacher calls={steps:2d} student slope={slope:.4f} paired={paired:.4f} ODE error={exact:.4f}")

# teacher calls= 2 student slope=0.2500 paired=0.0000 ODE error=0.3536
# teacher calls= 4 student slope=0.3164 paired=0.0000 ODE error=0.1544
# teacher calls= 8 student slope=0.3436 paired=0.0000 ODE error=0.0728
# teacher calls=16 student slope=0.3561 paired=0.0000 ODE error=0.0354
