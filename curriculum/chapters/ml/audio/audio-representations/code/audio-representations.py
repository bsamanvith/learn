from math import cos, pi

rate = 8000
for frequency in (1000, 3000, 5000, 8000):
    folded = abs((frequency + rate / 2) % rate - rate / 2)
    def samples(hz):
        return [cos(2 * pi * hz * n / rate) for n in range(8)]
    error = max(abs(a - b) for a, b in zip(samples(frequency), samples(folded)))
    assert error < 1e-12
    print(f"{frequency} Hz -> {folded:.0f} Hz; first two {samples(frequency)[0]:.1f}, {samples(frequency)[1]:.3f}")

# 1000 Hz -> 1000 Hz; first two 1.0, 0.707
# 3000 Hz -> 3000 Hz; first two 1.0, -0.707
# 5000 Hz -> 3000 Hz; first two 1.0, -0.707
# 8000 Hz -> 0 Hz; first two 1.0, 1.000
