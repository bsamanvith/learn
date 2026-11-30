n, width = 12, 3
reachable = {n-1}
for layers in range(7):
    predicted = min(n, 1 + layers * (width-1))
    assert len(reachable) == predicted
    print(f"layers={layers} earliest={min(reachable):2d} reachable={len(reachable):2d}")
    reachable = {j for i in reachable for j in range(max(0, i-width+1), i+1)}

# layers=0 earliest=11 reachable= 1
# layers=1 earliest= 9 reachable= 3
# layers=2 earliest= 7 reachable= 5
# layers=3 earliest= 5 reachable= 7
# layers=4 earliest= 3 reachable= 9
# layers=5 earliest= 1 reachable=11
# layers=6 earliest= 0 reachable=12
