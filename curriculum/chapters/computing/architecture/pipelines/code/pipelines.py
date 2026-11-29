import random

# 1. A five-stage in-order pipeline. Each instruction: (text, register written, registers read, is a load)
PROG = [("lw  x1, 0(x2)", 1, [2], True), ("add x3, x1, x4", 3, [1, 4], False), ("sub x5, x3, x6", 5, [3, 6], False),
        ("or  x7, x8, x9", 7, [8, 9], False), ("and x10, x5, x7", 10, [5, 7], False), ("sw  x10, 8(x2)", 0, [10, 2], False)]

def schedule(prog, forwarding):
    """Cycle in which each instruction enters IF, ID, EX, MEM, WB (cycles counted from 1)."""
    s = []
    for i, (_, _, reads, _) in enumerate(prog):
        st = []
        for k in range(5):
            c = 1 if k == 0 else st[k - 1] + 1
            if i:
                c = max(c, s[i - 1][k] + 1)                 # one instruction per stage per cycle
                if k < 4: c = max(c, s[i - 1][k + 1])        # in order: wait until the one ahead moves on
            if k == 2:                                        # EX needs its operands
                for p in range(i):
                    _, w, _, load = prog[p]
                    if w and w in reads:
                        if forwarding: c = max(c, s[p][3] + 1 if load else s[p][2] + 1)
                        else:          c = max(c, s[p][4] + 1)  # registers written in WB's first half, read in ID's second
            st.append(c)
        s.append(st)
    return s

for fw in (False, True):
    s = schedule(PROG, fw)
    total = s[-1][4]
    print(f"forwarding {'on ' if fw else 'off'}: {total} cycles, {total - (len(PROG) + 4)} stalls")
print(f"unpipelined: {5 * len(PROG)} cycles")

# 2. CPI with hazards: CPI = 1 + (stalls per instruction). A classic mix:
loads, load_use, branches, mispredict, penalty = 0.25, 0.4, 0.15, 0.08, 3
cpi = 1 + loads * load_use * 1 + branches * mispredict * penalty
print(f"CPI = 1 + 0.25*0.4*1 + 0.15*0.08*3 = {cpi:.3f}")

# 3. Branch predictors on three branch patterns
def predictors():
    class Static:   name = "always taken";  guess = lambda s: 1; update = lambda s, o: None
    class OneBit:
        name = "1-bit";   st = 1
        def guess(s): return s.st
        def update(s, o): s.st = o
    class TwoBit:
        name = "2-bit";   st = 2
        def guess(s): return int(s.st >= 2)
        def update(s, o): s.st = min(3, s.st + 1) if o else max(0, s.st - 1)
    class History:
        name = "8-bit history"
        def __init__(s): s.h, s.tab = 0, {}
        def guess(s): return int(s.tab.get(s.h, 2) >= 2)
        def update(s, o):
            c = s.tab.get(s.h, 2); s.tab[s.h] = min(3, c + 1) if o else max(0, c - 1); s.h = ((s.h << 1) | o) & 255
    return [Static(), OneBit(), TwoBit(), History()]

def accuracy(outcomes):
    ps, hits = predictors(), [0] * 4
    for o in outcomes:
        for j, p in enumerate(ps):
            hits[j] += p.guess() == o; p.update(o)
    return [h / len(outcomes) for h in hits]

random.seed(1)
pats = {"loop of 6 (TTTTTN...)": [int(t % 6 != 5) for t in range(6000)],
        "alternating (TNTN...)": [t % 2 for t in range(6000)],
        "random, P(T) = 0.7":    [int(random.random() < 0.7) for _ in range(6000)]}
print(f"{'pattern':24s}" + "".join(f"{p.name:>15s}" for p in predictors()))
for name, o in pats.items():
    print(f"{name:24s}" + "".join(f"{a:15.3f}" for a in accuracy(o)))

# 4. The dataflow limit: an ideal out-of-order core issuing up to w instructions per cycle,
#    each taking 1 cycle once its inputs are ready. Greedy scheduling meets max(N/w, depth) within a factor 2.
random.seed(2)
N = 2000
deps = [[j for j in random.sample(range(max(0, i - 12), i), min(i, 2))] for i in range(N)]  # each reads 2 recent results
depth = [0] * N
for i in range(N):
    depth[i] = 1 + max((depth[j] for j in deps[i]), default=0)
D = max(depth)
for w in (1, 2, 4, 8, 64):
    done, finish, t, ready = [False] * N, [0] * N, 0, []
    left = N
    while left:
        t += 1
        avail = [i for i in range(N) if not done[i] and all(done[j] and finish[j] < t for j in deps[i])][:w]
        for i in avail: done[i], finish[i] = True, t
        left -= len(avail)
    print(f"width {w:2d}: {t:4d} cycles   lower bound max(N/w, D) = {max(-(-N // w), D):4d}   greedy bound N/w + D = {N // w + D:4d}")

# forwarding off: 18 cycles, 8 stalls
# forwarding on : 11 cycles, 1 stalls
# unpipelined: 30 cycles
# CPI = 1 + 0.25*0.4*1 + 0.15*0.08*3 = 1.136
# pattern                    always taken          1-bit          2-bit  8-bit history
# loop of 6 (TTTTTN...)             0.833          0.667          0.833          1.000
# alternating (TNTN...)             0.500          0.000          0.000          0.999
# random, P(T) = 0.7                0.701          0.583          0.638          0.642
# width  1: 2000 cycles   lower bound max(N/w, D) = 2000   greedy bound N/w + D = 2573
# width  2: 1005 cycles   lower bound max(N/w, D) = 1000   greedy bound N/w + D = 1573
# width  4:  606 cycles   lower bound max(N/w, D) =  573   greedy bound N/w + D = 1073
# width  8:  573 cycles   lower bound max(N/w, D) =  573   greedy bound N/w + D =  823
# width 64:  573 cycles   lower bound max(N/w, D) =  573   greedy bound N/w + D =  604
