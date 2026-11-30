from math import exp, log

def sigmoid(x):
    return 1 / (1 + exp(-x))

for scale in (1, 2, 4):
    p = 0.5
    gradient = scale * p * (1 - p)
    fisher = scale**2 * p * (1 - p)
    for name, direction in (("ordinary", gradient), ("natural", gradient / fisher)):
        q = sigmoid(scale * 0.5 * direction)
        kl = p * log(p / q) + (1 - p) * log((1 - p) / (1 - q))
        print(f"scale={scale} {name:8} p={q:.4f} KL={kl:.4f}")

# scale=1 ordinary p=0.5312 KL=0.0020
# scale=1 natural  p=0.6225 KL=0.0309
# scale=2 ordinary p=0.6225 KL=0.0309
# scale=2 natural  p=0.6225 KL=0.0309
# scale=4 ordinary p=0.8808 KL=0.4338
# scale=4 natural  p=0.6225 KL=0.0309
