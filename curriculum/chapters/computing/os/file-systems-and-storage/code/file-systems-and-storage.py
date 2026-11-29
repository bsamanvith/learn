import math, os

# 1. An ext2-style inode: 12 direct pointers, then single, double and triple indirect blocks.
B, PTR = 4096, 4                      # 4 KiB blocks, 4-byte block numbers
P = B // PTR                          # 1024 pointers per indirect block
def blocks_for(size):
    data = math.ceil(size / B); rest = max(data - 12, 0)
    s1 = min(rest, P); rest -= s1
    s2 = min(rest, P * P); rest -= s2
    s3 = rest
    meta = (s1 > 0) + (s2 > 0) * (1 + math.ceil(s2 / P)) + (s3 > 0) * (1 + math.ceil(s3 / P**2) + math.ceil(s3 / P))
    return data, meta
max_blocks = 12 + P + P**2 + P**3
print(f"max file size {max_blocks * B / 2**40:.3f} TiB ({max_blocks:,} blocks)")
for size in [10_000, 1 << 20, 1 << 30]:
    d, m = blocks_for(size)
    print(f"{size:>12,} bytes: {d:>7,} data blocks + {m:>4} pointer blocks")

# 2. Path lookup: each component is a directory read plus an inode read.
fs = {"/": {"home": 2}, 2: {"ana": 3}, 3: {"notes.txt": 4}}
def lookup(path):
    ino, reads = "/", 0
    for part in path.strip("/").split("/"):
        ino = fs[ino][part]; reads += 2
    return ino, reads
print("lookup /home/ana/notes.txt -> inode %d after %d disk reads (without caching)" % lookup("/home/ana/notes.txt"))

# 3. A hard disk: seek + half a rotation + transfer.
def disk_ms(nbytes, seek=4.0, rpm=7200, mb_s=200):
    return seek + 0.5 * 60_000 / rpm + nbytes / (mb_s * 1e6) * 1e3
rand4k, seq = disk_ms(4096), disk_ms(100 * 2**20)
print(f"random 4 KiB read {rand4k:.2f} ms -> {4096 / rand4k / 1e3:.2f} MB/s; "
      f"one 100 MiB sequential read {seq:.0f} ms -> {100 * 2**20 / seq / 1e3:.0f} MB/s")

# 4. RAID 5: parity is the XOR of the data blocks, so any one lost block can be rebuilt.
disks = [os.urandom(16) for _ in range(4)]
parity = bytes(a ^ b ^ c ^ d for a, b, c, d in zip(*disks))
lost = 2
rebuilt = bytes(x ^ y ^ z ^ p for x, y, z, p in zip(*[disks[i] for i in range(4) if i != lost], parity))
print("RAID 5 rebuilt disk 2 correctly:", rebuilt == disks[lost])
print("small write cost: read old data + old parity, write new data + new parity = 4 I/Os")

# Mean time to data loss of RAID 5 with N disks (exact Markov-chain answer, and its approximation).
N, mttf, mttr = 5, 1e6, 24                     # hours
lam, mu = 1 / mttf, 1 / mttr
exact = (mu + (2 * N - 1) * lam) / (N * (N - 1) * lam**2)
print(f"RAID 5 MTTDL {exact / 8766:,.0f} years (approx MTTF^2/(N(N-1)MTTR) = {mttf**2 / (N * (N - 1) * mttr) / 8766:,.0f})")
bits = 4 * 4e12 * 8                            # rebuilding reads the 4 surviving 4 TB disks
print(f"chance of an unreadable sector during the rebuild, at 1 per 1e14 bits: {1 - math.exp(-bits / 1e14):.0%}")

# 5. Crash consistency: an append writes data (D), inode (I) and bitmap (B). Crash after any prefix.
plans = {"no journal": ["I", "B", "D"],
         "metadata journal (ordered)": ["D", "Tb", "Ji", "Jb", "Te", "I", "B"],
         "full data journal": ["Tb", "Jd", "Ji", "Jb", "Te", "D", "I", "B"]}
def after_reboot(plan, n):
    w = set(plan[:n]); D, I, Bm = "D" in w, "I" in w, "B" in w
    if "Te" in w: I = Bm = True; D = D or "Jd" in w        # recovery replays a committed transaction
    return (I == Bm) and (D or not I)                       # consistent and no garbage
for name, plan in plans.items():
    ok = [after_reboot(plan, n) for n in range(len(plan) + 1)]
    print(f"{name:27}: safe at {sum(ok)} of {len(ok)} crash points")

# max file size 4.004 TiB (1,074,791,436 blocks)
#       10,000 bytes:       3 data blocks +    0 pointer blocks
#    1,048,576 bytes:     256 data blocks +    1 pointer blocks
# 1,073,741,824 bytes: 262,144 data blocks +  257 pointer blocks
# lookup /home/ana/notes.txt -> inode 4 after 6 disk reads (without caching)
# random 4 KiB read 8.19 ms -> 0.50 MB/s; one 100 MiB sequential read 532 ms -> 197 MB/s
# RAID 5 rebuilt disk 2 correctly: True
# small write cost: read old data + old parity, write new data + new parity = 4 I/Os
# RAID 5 MTTDL 237,712 years (approx MTTF^2/(N(N-1)MTTR) = 237,661)
# chance of an unreadable sector during the rebuild, at 1 per 1e14 bits: 72%
# no journal                 : safe at 2 of 4 crash points
# metadata journal (ordered) : safe at 8 of 8 crash points
# full data journal          : safe at 9 of 9 crash points
