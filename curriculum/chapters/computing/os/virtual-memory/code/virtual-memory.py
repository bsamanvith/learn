from collections import OrderedDict

# Two-level page tables for 32-bit addresses with 4 KiB pages: 10 + 10 + 12 bits.
class AddressSpace:
    def __init__(self):
        self.directory = {}                         # dir index -> page table (dict: table index -> frame)
        self.next_frame, self.faults = 0x100, 0
    def translate(self, va, mem_reads):
        d, t, off = va >> 22, (va >> 12) & 0x3FF, va & 0xFFF
        mem_reads.append("dir"); table = self.directory.get(d)
        if table is None: table = self.directory[d] = {}
        mem_reads.append("pte"); frame = table.get(t)
        if frame is None:                           # page fault: the OS allocates a frame on demand
            self.faults += 1; frame = table[t] = self.next_frame; self.next_frame += 1
        return frame << 12 | off

class TLB:
    def __init__(self, entries): self.n, self.map, self.hits, self.misses = entries, OrderedDict(), 0, 0
    def lookup(self, aspace, va):
        vpn, reads = va >> 12, []
        if vpn in self.map: self.hits += 1; self.map.move_to_end(vpn); return self.map[vpn] << 12 | (va & 0xFFF), reads
        self.misses += 1; pa = aspace.translate(va, reads)
        self.map[vpn] = pa >> 12
        if len(self.map) > self.n: self.map.popitem(last=False)
        return pa, reads

a, tlb = AddressSpace(), TLB(4)
pa, reads = tlb.lookup(a, 0x00403A10)
print(f"0x00403a10 -> dir {0x00403A10 >> 22}, table {(0x00403A10 >> 12) & 0x3FF}, offset {0xA10}; "
      f"physical {pa:#010x}, extra reads {reads}")
for va in range(0x00403A14, 0x00403A14 + 4 * 1000, 4): tlb.lookup(a, va)     # a sequential sweep of 4000 bytes
print(f"sequential sweep: TLB hits {tlb.hits}, misses {tlb.misses}, page faults {a.faults}")

# Effective access time with a TLB: hit rate h, memory access m ns, two-level walk on a miss.
m, h = 100, 0.99
print(f"EAT = h*m + (1-h)*3m = {h * m + (1 - h) * 3 * m:.0f} ns (vs {3 * m} ns with no TLB)")

# Page replacement.
def faults(refs, frames, policy):
    mem, n, last, refbit, hand = [], 0, {}, {}, 0
    for t, p in enumerate(refs):
        if p in mem: last[p] = t; refbit[p] = 1; continue
        n += 1
        if len(mem) < frames: mem.append(p)
        elif policy == "fifo": mem.pop(0); mem.append(p)
        else:
            if policy == "lru": v = min(range(frames), key=lambda j: last[mem[j]])
            elif policy == "opt":
                nxt = lambda q: refs.index(q, t + 1) if q in refs[t + 1:] else float("inf")
                v = max(range(frames), key=lambda j: nxt(mem[j]))
            else:                                      # clock: skip pages whose reference bit is set
                while refbit[mem[hand]]: refbit[mem[hand]] = 0; hand = (hand + 1) % frames
                v, hand = hand, (hand + 1) % frames
            mem[v] = p
        last[p] = t; refbit[p] = 1
    return n

belady = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
for pol in ["fifo", "lru", "clock", "opt"]:
    print(f"{pol:5} faults with 1..6 frames: {[faults(belady, f, pol) for f in range(1, 7)]}")

# LRU is a stack algorithm: the set in memory with k frames is always inside the set with k+1.
def lru_sets(refs, k):
    mem, out = [], []
    for p in refs:
        if p in mem: mem.remove(p)
        mem.append(p); mem = mem[-k:]; out.append(set(mem))
    return out
import random
rng = random.Random(3); refs = [rng.randrange(8) for _ in range(2000)]
print("LRU inclusion holds on 2000 random references:",
      all(s <= S for k in range(1, 8) for s, S in zip(lru_sets(refs, k), lru_sets(refs, k + 1))))

# Copy-on-write fork: parent and child share frames, marked read-only, until one of them writes.
refcount = {}
def fork_cow(space):
    for f in space: refcount[f] = refcount.get(f, 1) + 1
    return list(space)
def write(space, i, frames):
    if refcount[space[i]] > 1:                     # protection fault: copy the shared page
        refcount[space[i]] -= 1; space[i] = next(frames); refcount[space[i]] = 1; return 1
    return 0
frames = iter(range(1000, 2000)); parent = list(range(256)); child = fork_cow(parent)
copies = sum(write(child, i, frames) for i in [3, 3, 17, 40, 41, 42, 99, 100, 101, 200, 201, 255])
print(f"fork of a 256-page process, child writes 12 times to 11 pages: {copies} pages copied, not 256")

# 0x00403a10 -> dir 1, table 3, offset 2576; physical 0x00100a10, extra reads ['dir', 'pte']
# sequential sweep: TLB hits 999, misses 2, page faults 2
# EAT = h*m + (1-h)*3m = 102 ns (vs 300 ns with no TLB)
# fifo  faults with 1..6 frames: [12, 12, 9, 10, 5, 5]
# lru   faults with 1..6 frames: [12, 12, 10, 8, 5, 5]
# clock faults with 1..6 frames: [12, 12, 9, 10, 5, 5]
# opt   faults with 1..6 frames: [12, 9, 7, 6, 5, 5]
# LRU inclusion holds on 2000 random references: True
# fork of a 256-page process, child writes 12 times to 11 pages: 11 pages copied, not 256
