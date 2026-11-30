def rollout(a, action, horizon):
    x = 0
    for _ in range(horizon):
        x = a*x + action
    return x

theta = 0.2
for horizon in (1, 4, 8, 16):
    row = []
    for a in (0.75, 0.9):
        x = rollout(a, theta, horizon)
        gain = sum(a**j for j in range(horizon))
        grad = 2*(1-x)*gain
        def objective(u):
            return -(rollout(a,u,horizon)-1)**2
        fd = (objective(theta+1e-5)-objective(theta-1e-5))/2e-5
        assert abs(fd-grad) < 1e-7
        row.append(f"x={x:.3f}, gradient={grad:+.3f}")
    print(f"H={horizon:2d}  real {row[0]}  model {row[1]}")

# H= 1  real x=0.200, gradient=+1.600  model x=0.200, gradient=+1.600
# H= 4  real x=0.547, gradient=+2.478  model x=0.688, gradient=+2.147
# H= 8  real x=0.720, gradient=+2.016  model x=1.139, gradient=-1.584
# H=16  real x=0.792, gradient=+1.647  model x=1.629, gradient=-10.255
