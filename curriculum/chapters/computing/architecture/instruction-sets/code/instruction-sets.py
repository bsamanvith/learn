# A tiny RISC-V interpreter: enough of RV32I (plus mul) to run two programs, count instructions and watch the stack.
REG = {"zero": 0, "ra": 1, "sp": 2, "t0": 5, "t1": 6, "t2": 7, "a0": 10}

def assemble(src):
    lines, labels = [], {}
    for raw in src.strip().splitlines():
        code = raw.split("#")[0].strip()
        if ":" in code:
            lab, code = code.split(":")
            labels[lab.strip()] = 4 * len(lines)
            code = code.strip()
        if code:
            op, *args = code.replace(",", " ").replace("(", " ").replace(")", " ").split()
            lines.append((op, args))
    return lines, labels

def run(src, mem=None, sp=1024):
    prog, labels = assemble(src)
    x, mem, pc, count, depth = [0] * 32, dict(mem or {}), 0, 0, 0
    x[2] = sp
    while True:
        op, a = prog[pc // 4]
        if op == "ecall":
            return x, count, depth
        r = lambda s: x[REG[s]]
        def w(s, v):
            if REG[s]: x[REG[s]] = v
        nxt = pc + 4
        if op == "addi":   w(a[0], r(a[1]) + int(a[2]))
        elif op == "add":  w(a[0], r(a[1]) + r(a[2]))
        elif op == "mul":  w(a[0], r(a[1]) * r(a[2]))
        elif op == "lw":   w(a[0], mem.get(r(a[2]) + int(a[1]), 0))
        elif op == "sw":   mem[r(a[2]) + int(a[1])] = r(a[0])
        elif op == "bne":  nxt = labels[a[2]] if r(a[0]) != r(a[1]) else nxt
        elif op == "blt":  nxt = labels[a[2]] if r(a[0]) < r(a[1]) else nxt
        elif op == "jal":  w(a[0], pc + 4); nxt = labels[a[1]]
        elif op == "jalr": nxt = r(a[2]) + int(a[1])
        pc, count = nxt, count + 1
        depth = max(depth, sp - x[2])

SUM = """
      addi a0, zero, 0      # sum = 0
      addi t0, zero, 256    # p = &arr[0]
      addi t1, zero, 5      # n = 5
loop: lw   t2, 0(t0)        # t2 = *p
      add  a0, a0, t2       # sum += t2
      addi t0, t0, 4        # p += 4
      addi t1, t1, -1       # n -= 1
      bne  t1, zero, loop
      ecall
"""
x, count, _ = run(SUM, {256: 3, 260: 1, 264: 4, 268: 1, 272: 5})
print(f"sum of [3, 1, 4, 1, 5] = {x[10]} in {count} instructions")

FACT = """
main: addi a0, zero, {n}
      jal  ra, fact
      ecall
fact: addi t0, zero, 2
      blt  a0, t0, base     # n < 2: return 1
      addi sp, sp, -8       # push a two-word frame
      sw   ra, 4(sp)
      sw   a0, 0(sp)
      addi a0, a0, -1
      jal  ra, fact         # a0 = (n-1)!
      lw   t1, 0(sp)
      lw   ra, 4(sp)
      addi sp, sp, 8        # pop
      mul  a0, a0, t1
      jalr zero, 0(ra)      # return
base: addi a0, zero, 1
      jalr zero, 0(ra)
"""
for n in (1, 4, 10):
    x, count, depth = run(FACT.format(n=n))
    print(f"fact({n:2d}) = {x[10]:8d}   {count:3d} instructions   peak stack {depth:3d} bytes")

# Encoding: every RV32I instruction is one 32-bit word. I-type: imm[11:0] rs1 funct3 rd opcode
def i_type(imm, rs1, funct3, rd, opcode): return (imm & 0xFFF) << 20 | rs1 << 15 | funct3 << 12 | rd << 7 | opcode
def r_type(f7, rs2, rs1, f3, rd, opcode): return f7 << 25 | rs2 << 20 | rs1 << 15 | f3 << 12 | rd << 7 | opcode
print(f"addi t0, zero, 42  -> {i_type(42, 0, 0, 5, 0x13):#010x}")
print(f"addi t1, t1, -1    -> {i_type(-1, 6, 0, 6, 0x13):#010x}")
print(f"add  a0, a0, t2    -> {r_type(0, 7, 10, 0, 10, 0x33):#010x}")
print(f"sub  a0, a0, t2    -> {r_type(0x20, 7, 10, 0, 10, 0x33):#010x}")

# sum of [3, 1, 4, 1, 5] = 14 in 28 instructions
# fact( 1) =        1     6 instructions   peak stack   0 bytes
# fact( 4) =       24    42 instructions   peak stack  24 bytes
# fact(10) =  3628800   114 instructions   peak stack  72 bytes
# addi t0, zero, 42  -> 0x02a00293
# addi t1, t1, -1    -> 0xfff30313
# add  a0, a0, t2    -> 0x00750533
# sub  a0, a0, t2    -> 0x40750533
