import numpy as np

class Tensor:
    """An array that remembers the operation and parents that produced it."""
    def __init__(self, data, parents=(), backward=lambda g: ()):
        self.data = np.asarray(data, dtype=float)
        self.grad = np.zeros_like(self.data)
        self.parents, self._backward = parents, backward    # backward: output grad -> one grad per parent

    def __add__(self, o):
        o = o if isinstance(o, Tensor) else Tensor(o)
        return Tensor(self.data + o.data, (self, o), lambda g: (unbroadcast(g, self.data.shape), unbroadcast(g, o.data.shape)))

    def __mul__(self, o):
        o = o if isinstance(o, Tensor) else Tensor(o)
        return Tensor(self.data * o.data, (self, o), lambda g: (unbroadcast(g * o.data, self.data.shape), unbroadcast(g * self.data, o.data.shape)))

    def __matmul__(self, o):                 # (N, k) @ (k, m): the VJPs are g @ W^T and X^T @ g
        return Tensor(self.data @ o.data, (self, o), lambda g: (g @ o.data.T, self.data.T @ g))

    def relu(self):
        return Tensor(np.maximum(self.data, 0), (self,), lambda g: (g * (self.data > 0),))

    def cross_entropy(self, y):              # mean over rows of -log softmax(logits)[y], fused for stability
        z = self.data - self.data.max(1, keepdims=True)
        p = np.exp(z); p /= p.sum(1, keepdims=True)
        n = len(y); loss = -np.log(p[np.arange(n), y]).mean()
        def back(g):
            d = p.copy(); d[np.arange(n), y] -= 1
            return (g * d / n,)
        return Tensor(loss, (self,), back)

    def backward(self):
        order, seen = [], set()
        def visit(t):                        # depth-first: a node is appended after all its parents
            if id(t) in seen: return
            seen.add(id(t))
            for p in t.parents: visit(p)
            order.append(t)
        visit(self)
        self.grad = np.ones_like(self.data)
        for t in reversed(order):            # children before parents
            for p, g in zip(t.parents, t._backward(t.grad)):
                p.grad = p.grad + g          # +=, because a tensor used twice gets both contributions

def unbroadcast(g, shape):
    """Sum a gradient over the axes that broadcasting stretched, so it matches the input's shape."""
    while g.ndim > len(shape): g = g.sum(0)
    for ax, s in enumerate(shape):
        if s == 1 and g.shape[ax] != 1: g = g.sum(ax, keepdims=True)
    return g

# Data: two interleaved half-moons
rng = np.random.default_rng(0)
n = 200; t = rng.uniform(0, np.pi, n); y = rng.integers(0, 2, n)
X = np.where(y[:, None] == 0, np.c_[np.cos(t), np.sin(t)], np.c_[1 - np.cos(t), 0.5 - np.sin(t)]) + 0.1 * rng.normal(size=(n, 2))

def init(h=16):
    return [Tensor(rng.normal(size=(2, h)) * np.sqrt(2 / 2)), Tensor(np.zeros((1, h))),
            Tensor(rng.normal(size=(h, 2)) * np.sqrt(1 / h)), Tensor(np.zeros((1, 2)))]
def model(P, X):
    W1, b1, W2, b2 = P
    return ((Tensor(X) @ W1 + b1).relu() @ W2 + b2)    # b1 has shape (1, h): broadcast over the batch

# Gradient check: central differences against backward(), for every parameter entry
P = init()
loss = model(P, X).cross_entropy(y); loss.backward()
worst, h = 0.0, 1e-6
for p in P:
    for i in np.ndindex(p.data.shape):
        old = p.data[i]
        p.data[i] = old + h; fp = model(P, X).cross_entropy(y).data
        p.data[i] = old - h; fm = model(P, X).cross_entropy(y).data
        p.data[i] = old
        num = (fp - fm) / (2 * h)
        worst = max(worst, abs(num - p.grad[i]) / max(1e-8, abs(num) + abs(p.grad[i])))
print(f"gradient check over {sum(p.data.size for p in P)} parameters: worst relative error {worst:.1e}")

# Train with plain gradient descent
for step in range(1001):
    for p in P: p.grad = np.zeros_like(p.data)       # zero_grad: otherwise gradients pile up across steps
    loss = model(P, X).cross_entropy(y)
    loss.backward()
    for p in P: p.data -= 0.5 * p.grad
    if step % 250 == 0:
        acc = (model(P, X).data.argmax(1) == y).mean()
        print(f"step {step:4d}  loss {float(loss.data):.4f}  accuracy {acc:.3f}")

# gradient check over 82 parameters: worst relative error 3.1e-08
# step    0  loss 0.9587  accuracy 0.630
# step  250  loss 0.0587  accuracy 0.995
# step  500  loss 0.0215  accuracy 0.995
# step  750  loss 0.0135  accuracy 1.000
# step 1000  loss 0.0099  accuracy 1.000
