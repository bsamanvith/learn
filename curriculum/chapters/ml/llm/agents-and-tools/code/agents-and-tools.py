from collections import deque

def shortest(target):
    queue, seen = deque([(1, 0)]), {1}
    while queue:
        x, steps = queue.popleft()
        if x == target:
            return steps
        for nxt in (x+1, 2*x):
            if nxt <= target and nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, steps+1))

for target in (5, 6, 7, 8, 15):
    x, calls = 1, 0
    while x < target:
        x = 2*x if 2*x <= target else x+1
        calls += 1
    print(f"target={target:2d} greedy={calls} optimal={shortest(target)}")

# target= 5 greedy=3 optimal=3
# target= 6 greedy=4 optimal=3
# target= 7 greedy=5 optimal=4
# target= 8 greedy=3 optimal=3
# target=15 greedy=10 optimal=6
