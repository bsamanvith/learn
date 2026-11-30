"""Check conservation for Burgers Riemann data by midpoint integration."""
for left,right in [(2,0),(0,2)]:
    for t in (0.25,0.5,1):
        def state(x):
            if left>right:
                return left if x<(left+right)*t/2 else right
            return min(right,max(left,x/t))
        n=12000;dx=6/n
        mass=sum(state(-3+(j+.5)*dx)*dx for j in range(n))
        exact=3*(left+right)+t*(left**2-right**2)/2
        print(f"states {left},{right}; t={t}: mass {mass:.5f}, flux balance {exact:.5f}")
