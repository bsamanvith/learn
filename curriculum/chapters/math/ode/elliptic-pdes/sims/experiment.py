"""Jacobi relaxation on a unit square with warm north side and cool other sides."""
n=8
u=[[0.0]*(n+1) for _ in range(n+1)]
for i in range(1,n): u[n][i]=1
for iteration in range(257):
    avg=lambda j,i:(u[j-1][i]+u[j+1][i]+u[j][i-1]+u[j][i+1])/4
    if iteration in (0,8,32,64,256):
        residual=max(abs(u[j][i]-avg(j,i)) for j in range(1,n) for i in range(1,n))
        print(f"sweep {iteration}: centre {u[n//2][n//2]:.8f}, averaging residual {residual:.8f}")
    v=[row.copy() for row in u]
    for j in range(1,n):
        for i in range(1,n): v[j][i]=avg(j,i)
    u=v
