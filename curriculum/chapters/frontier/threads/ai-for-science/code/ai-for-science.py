for r in (0.20, 0.40, 0.50, 0.55):
    u = [(-1)**i for i in range(8)]
    for _ in range(10):
        u = [(1-2*r)*v + r*(u[i-1]+u[(i+1) % len(u)])
             for i, v in enumerate(u)]
    print(f"r={r:.2f}  mean={sum(u)/len(u):.3f}  "
          f"amplitude={max(map(abs,u)):.5f}  predicted={abs(1-4*r)**10:.5f}")

# r=0.20  mean=0.000  amplitude=0.00000  predicted=0.00000
# r=0.40  mean=0.000  amplitude=0.00605  predicted=0.00605
# r=0.50  mean=0.000  amplitude=1.00000  predicted=1.00000
# r=0.55  mean=0.000  amplitude=6.19174  predicted=6.19174
