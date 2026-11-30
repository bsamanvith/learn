"""Gradient descent near a strict saddle of f=(x²-1)²/4+y²/2."""
for start in (0,0.0001,0.01,0.1):
    x,y=start,1
    escape=None
    for k in range(121):
        if abs(x)>=0.5 and escape is None:
            escape=k
        if k in (0,20,60,120):
            print(f"x0={start}, k={k}: x={x:.6f}, y={y:.6f}, f={((x*x-1)**2/4+y*y/2):.6f}")
        x-=0.1*x*(x*x-1);y*=0.9
    print("first |x| >= 0.5:",escape)
