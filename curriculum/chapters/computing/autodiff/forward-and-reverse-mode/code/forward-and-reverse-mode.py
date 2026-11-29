import math

OPS = [0]   # counts primitive operations, to compare costs

class Dual:
    """a + b·ε with ε² = 0. Arithmetic on duals carries a derivative along with the value."""
    def __init__(self, a, b=0.0): self.a, self.b = a, b
    def __add__(self, o): o = lift(o); OPS[0] += 1; return Dual(self.a + o.a, self.b + o.b)
    __radd__ = __add__
    def __mul__(self, o): o = lift(o); OPS[0] += 1; return Dual(self.a * o.a, self.a * o.b + self.b * o.a)
    __rmul__ = __mul__
    def __neg__(self): return self * -1.0
    def __sub__(self, o): return self + (-1.0) * lift(o)
    def __repr__(self): return f"{self.a:.6f} + {self.b:.6f}ε"

def lift(x): return x if isinstance(x, Dual) else Dual(x)
def sin(x):
    OPS[0] += 1
    if isinstance(x, Dual): return Dual(math.sin(x.a), math.cos(x.a) * x.b)
    return math.sin(x)
def cos(x):
    OPS[0] += 1
    if isinstance(x, Dual): return Dual(math.cos(x.a), -math.sin(x.a) * x.b)
    return math.cos(x)

class Var:
    """Reverse mode: a node on a tape. Values may themselves be Duals (forward-over-reverse)."""
    tape = []
    def __init__(self, v, parents=()): self.v, self.parents, self.g = v, parents, 0.0; Var.tape.append(self)
    def __add__(self, o): o = o if isinstance(o, Var) else Var(o); OPS[0] += 1; return Var(self.v + o.v, ((self, 1.0), (o, 1.0)))
    __radd__ = __add__
    def __mul__(self, o): o = o if isinstance(o, Var) else Var(o); OPS[0] += 1; return Var(self.v * o.v, ((self, o.v), (o, self.v)))
    __rmul__ = __mul__
def vsin(x): OPS[0] += 1; return Var(sin(x.v), ((x, cos(x.v)),))

def reverse_grad(f, xs):
    Var.tape = []
    ins = [Var(x) for x in xs]
    out = f(ins, vsin)
    out.g = 1.0
    for n in reversed(Var.tape):
        for p, d in n.parents:
            p.g = p.g + n.g * d; OPS[0] += 2
    return [i.g for i in ins]

def f(x, s):                       # f: R^n -> R, f(x) = sum_i sin(x_i x_{i+1})
    tot = s(x[0] * x[1])
    for i in range(1, len(x) - 1): tot = tot + s(x[i] * x[i + 1])
    return tot
fd = lambda x, s=sin: f(x, s)

x = [0.1 * (i + 1) for i in range(6)]
g_rev = reverse_grad(f, x)
g_fwd = [fd([Dual(xj, 1.0 if j == i else 0.0) for j, xj in enumerate(x)]).b for i in range(len(x))]
print("reverse:", " ".join(f"{v:.6f}" for v in g_rev))
print("forward:", " ".join(f"{v:.6f}" for v in g_fwd))

# Cost of the full gradient as n grows: forward needs n passes, reverse needs one.
for n in (10, 100, 1000):
    x = [0.001 * i for i in range(n)]
    OPS[0] = 0; fd([Dual(xj) for xj in x]); one = OPS[0]             # one evaluation, counting every primitive
    OPS[0] = 0; [fd([Dual(xj, 1.0 if j == i else 0.0) for j, xj in enumerate(x)]) for i in range(n)]; fwd = OPS[0]
    OPS[0] = 0; reverse_grad(f, x); rev = OPS[0]
    print(f"n = {n:4d}: one evaluation {one:5d} ops   forward mode {fwd:8d} ({fwd / one:6.1f}x)   reverse mode {rev:5d} ({rev / one:.1f}x)")

# Hessian-vector product: forward-over-reverse. Feed duals x + εv into the reverse sweep.
x = [0.1 * (i + 1) for i in range(6)]; v = [1.0, 0.0, 0.0, 0.0, 0.0, 1.0]
hv = [gi.b for gi in reverse_grad(f, [Dual(xi, vi) for xi, vi in zip(x, v)])]
h = 1e-5
gp = reverse_grad(f, [xi + h * vi for xi, vi in zip(x, v)]); gm = reverse_grad(f, [xi - h * vi for xi, vi in zip(x, v)])
print("Hv (forward-over-reverse):", " ".join(f"{t:+.6f}" for t in hv))
print("Hv (finite differences):  ", " ".join(f"{(a - b) / (2 * h):+.6f}" for a, b in zip(gp, gm)))

# reverse: 0.199960 0.399440 0.596764 0.787876 0.965229 0.477668
# forward: 0.199960 0.399440 0.596764 0.787876 0.965229 0.477668
# n =   10: one evaluation    26 ops   forward mode      260 (  10.0x)   reverse mode   130 (5.0x)
# n =  100: one evaluation   296 ops   forward mode    29600 ( 100.0x)   reverse mode  1480 (5.0x)
# n = 1000: one evaluation  2996 ops   forward mode  2996000 (1000.0x)   reverse mode 14980 (5.0x)
# Hv (forward-over-reverse): -0.000800 +0.999400 +0.000000 +0.000000 +0.866680 -0.073880
# Hv (finite differences):   -0.000800 +0.999400 +0.000000 +0.000000 +0.866680 -0.073880
