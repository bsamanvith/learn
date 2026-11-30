from itertools import product

def plan(start, target, horizon):
    candidates = []
    for sequence in product((-1, 0, 1), repeat=horizon):
        x, cost = start, 0
        for action in sequence:
            x += action
            if not 0 <= x <= 5:
                break
            cost += (x - target) ** 2 + 0.1 * abs(action)
        else:
            candidates.append((cost + (x - target) ** 2, sequence))
    return min(candidates)[1]

for feedback in (False, True):
    x = 0
    original = plan(x, 3, 4)
    trace = [x]
    for t in range(4):
        action = plan(x, 3, 4)[0] if feedback else original[t]
        x += action + int(t == 0)
        trace.append(x)
    print("feedback", feedback, "squares", trace, "final error", abs(x - 3))

# feedback False squares [0, 2, 3, 4, 4] final error 1
# feedback True squares [0, 2, 3, 3, 3] final error 0
