"""Scalar finite-horizon LQR for an inventory deviation with unit penalty weights."""
for horizon in (1,2,4,8):
    P=1; reverse_gains=[]
    for _ in range(horizon):
        reverse_gains.append(P/(1+P))
        P=1+P/(1+P)
    x=2; cost=0
    for gain in reversed(reverse_gains):
        u=-gain*x
        cost+=x*x+u*u
        x+=u
    cost+=x*x
    print(f"horizon {horizon}: first gain {reverse_gains[-1]:.6f}, final deviation {x:.6f}, cost {cost:.6f}, value {4*P:.6f}")
