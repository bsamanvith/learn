import math

class Node:
    """One primitive in a recorded graph: its value, its parents and the local derivatives."""
    tape = []                       # every node, in the order it was created (a topological order)

    def __init__(self, value, parents=(), local=(), op="input"):
        self.value, self.parents, self.local, self.op = value, parents, local, op
        self.adjoint = 0.0
        Node.tape.append(self)

    def __add__(self, o):
        o = o if isinstance(o, Node) else Node(o, op="const")
        return Node(self.value + o.value, (self, o), (1.0, 1.0), "add")
    __radd__ = __add__

    def __mul__(self, o):
        o = o if isinstance(o, Node) else Node(o, op="const")
        return Node(self.value * o.value, (self, o), (o.value, self.value), "mul")
    __rmul__ = __mul__

    def __sub__(self, o):
        return self + (-1.0) * o

    def __truediv__(self, o):
        o = o if isinstance(o, Node) else Node(o, op="const")
        return Node(self.value / o.value, (self, o), (1 / o.value, -self.value / o.value ** 2), "div")

def sin(x):
    return Node(math.sin(x.value), (x,), (math.cos(x.value),), "sin")

def exp(x):
    v = math.exp(x.value)
    return Node(v, (x,), (v,), "exp")

def grad(f, *xs):
    """Run f on fresh input nodes, then sweep the recorded tape backwards."""
    Node.tape = []
    ins = [Node(x) for x in xs]
    out = f(*ins)
    out.adjoint = 1.0
    for n in reversed(Node.tape):                   # reverse creation order = reverse topological order
        for p, d in zip(n.parents, n.local):
            p.adjoint += n.adjoint * d               # chain rule, summed over every use of p
    return out.value, [i.adjoint for i in ins], len(Node.tape)

# 1. A small expression: f(x, y) = (x*y + sin x) * y
f = lambda x, y: (x * y + sin(x)) * y
val, (gx, gy), n = grad(f, 2.0, 3.0)
print(f"f(2, 3) = {val:.6f}   df/dx = {gx:.6f}   df/dy = {gy:.6f}   ({n} nodes)")
print(f"by hand: df/dx = y(y + cos x) = {3 * (3 + math.cos(2)):.6f}   df/dy = 2xy + sin x = {2*2*3 + math.sin(2):.6f}")
print("tape:", " -> ".join(t.op for t in Node.tape))

# 2. Control flow: the graph is the path that actually ran
def relu_ish(x):
    return x * 2.0 if x.value > 0 else x * 0.1   # a Python branch on a value
for x0 in (1.5, -1.5):
    _, (g,), _ = grad(relu_ish, x0)
    print(f"branchy f at x = {x0:+.1f}: derivative {g}")

# 3. A loop: Newton's method for sqrt(a), differentiated through every iteration
def newton_sqrt(a, iters):
    x = a * 0.0 + 1.0
    for _ in range(iters):
        x = 0.5 * (x + a / x)
    return x
a = 2.0
for iters in (1, 2, 3, 5, 8):
    v, (g,), n = grad(lambda a: newton_sqrt(a, iters), a)
    print(f"{iters} iterations: sqrt = {v:.12f}  d/da = {g:.12f}  graph has {n:3d} nodes")
print(f"exact:          sqrt = {math.sqrt(a):.12f}  d/da = {1 / (2 * math.sqrt(a)):.12f}")

# f(2, 3) = 20.727892   df/dx = 7.751559   df/dy = 12.909297   (6 nodes)
# by hand: df/dx = y(y + cos x) = 7.751559   df/dy = 2xy + sin x = 12.909297
# tape: input -> input -> mul -> sin -> add -> mul
# branchy f at x = +1.5: derivative 2.0
# branchy f at x = -1.5: derivative 0.1
# 1 iterations: sqrt = 1.500000000000  d/da = 0.500000000000  graph has   9 nodes
# 2 iterations: sqrt = 1.416666666667  d/da = 0.361111111111  graph has  13 nodes
# 3 iterations: sqrt = 1.414215686275  d/da = 0.353565936178  graph has  17 nodes
# 5 iterations: sqrt = 1.414213562373  d/da = 0.353553390593  graph has  25 nodes
# 8 iterations: sqrt = 1.414213562373  d/da = 0.353553390593  graph has  37 nodes
# exact:          sqrt = 1.414213562373  d/da = 0.353553390593
