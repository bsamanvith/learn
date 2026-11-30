from math import exp, log, pi

for z1, z2 in ((0, 1), (1, -1), (-1, 2)):
    s, shift = 0.4 * z1, z1**2
    x1, x2 = z1, z2 * exp(s) + shift
    recovered = (x2 - x1**2) * exp(-0.4 * x1)
    log_base = -log(2 * pi) - (x1**2 + recovered**2) / 2
    assert abs(recovered - z2) < 1e-12
    print(f"x=({x1:.1f},{x2:.3f}) inverse={recovered:.2f} log density={log_base-s:.3f}")

# x=(0.0,1.000) inverse=1.00 log density=-2.338
# x=(1.0,-0.492) inverse=-1.00 log density=-3.238
# x=(-1.0,2.341) inverse=2.00 log density=-3.938
