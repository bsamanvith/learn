from itertools import product

def reward(action):
    return -(action - 0.6) ** 2

for bias in (-0.4, 0.0, 0.4):
    action = 0.1
    for _ in range(30):
        slope = -2 * (action - 0.6) + bias
        action = min(1.0, max(0.0, action + 0.2 * slope))
    print(f"bias={bias:+.1f} dial={action:.3f} true reward={reward(action):.4f}")

pairs = list(product((-1, 1), repeat=2))
print("mean minimum error", sum(min(pair) for pair in pairs) / len(pairs))

# bias=-0.4 dial=0.400 true reward=-0.0400
# bias=+0.0 dial=0.600 true reward=-0.0000
# bias=+0.4 dial=0.800 true reward=-0.0400
# mean minimum error -0.5
