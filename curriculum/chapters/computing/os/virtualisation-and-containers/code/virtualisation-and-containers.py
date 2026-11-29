import hashlib

# 1. Popek and Goldberg: trap-and-emulate works iff every sensitive instruction is privileged.
#    (name, sensitive?, privileged?) -- privileged means it traps when run in user mode.
classic_x86 = [("add", False, False), ("mov cr3", True, True), ("hlt", True, True),
               ("popf", True, False),       # silently ignores the interrupt flag in user mode
               ("smsw", True, False),       # reveals machine state without trapping
               ("sgdt", True, False)]
riscv = [("add", False, False), ("csrw satp", True, True), ("wfi", True, True), ("sret", True, True)]
def virtualisable(isa):
    bad = [n for n, sens, priv in isa if sens and not priv]
    return not bad, bad
print("x86 (pre-VT-x) virtualisable:", virtualisable(classic_x86))
print("RISC-V virtualisable:        ", virtualisable(riscv))

# 2. Trap-and-emulate: the guest kernel runs deprivileged; privileged instructions trap to the VMM,
#    which applies them to the guest's *virtual* CPU state.
class VMM:
    def __init__(self): self.vcpu = {"interrupts": True, "page_table": 0}; self.traps = 0
    def run(self, program):
        for ins, arg in program:
            if ins in ("cli", "sti", "set_pt"):               # privileged: traps to the VMM
                self.traps += 1
                if ins == "cli": self.vcpu["interrupts"] = False
                elif ins == "sti": self.vcpu["interrupts"] = True
                else: self.vcpu["page_table"] = arg          # the VMM would build a shadow / nested table here
        return self.vcpu
vmm = VMM(); state = vmm.run([("add", 1), ("cli", None), ("set_pt", 0x5000), ("add", 2), ("sti", None)])
print(f"guest ran 5 instructions, {vmm.traps} trapped; virtual CPU state {state}")

# 3. Nested paging: each of the guest's n page-table reads is itself a guest-physical address
#    that the host must translate with its own m-level walk.
def two_d_walk(n, m): return (n + 1) * (m + 1) - 1
print("memory references for a TLB miss, native 4-level:", 4, "| nested 4-on-4:", two_d_walk(4, 4))

# 4. Containers: a PID namespace maps the same process to different ids inside and outside.
host_pids = {"init": 1, "sshd": 812, "nginx (container)": 4321, "worker (container)": 4322}
ns = {"nginx (container)": 1, "worker (container)": 2}           # pids seen inside the container
print("inside the container:", {k: v for k, v in ns.items()}, "| on the host:", {k: host_pids[k] for k in ns})

# 5. cgroups CPU quota: quota/period caps a group's CPU use, in cores.
for quota, period in [(50_000, 100_000), (200_000, 100_000)]:
    print(f"cpu.max = {quota} {period} -> at most {quota / period:g} cores")

# 6. Image layers: content-addressed, stacked; a lookup takes the topmost layer that has the path.
def digest(files): return "sha256:" + hashlib.sha256(repr(sorted(files.items())).encode()).hexdigest()[:12]
base = {"/bin/sh": "busybox", "/etc/os-release": "alpine 3.20"}
app = {"/app/server.py": "print('hi')", "/etc/os-release": None}   # None = whiteout (deleted in this layer)
layers = [base, app]
def lookup(path):
    for layer in reversed(layers):
        if path in layer: return layer[path]
    return None
print("layers:", [digest(l) for l in layers])
print("/bin/sh ->", lookup("/bin/sh"), "| /app/server.py ->", lookup("/app/server.py"), "| /etc/os-release ->", lookup("/etc/os-release"))

# x86 (pre-VT-x) virtualisable: (False, ['popf', 'smsw', 'sgdt'])
# RISC-V virtualisable:         (True, [])
# guest ran 5 instructions, 3 trapped; virtual CPU state {'interrupts': True, 'page_table': 20480}
# memory references for a TLB miss, native 4-level: 4 | nested 4-on-4: 24
# inside the container: {'nginx (container)': 1, 'worker (container)': 2} | on the host: {'nginx (container)': 4321, 'worker (container)': 4322}
# cpu.max = 50000 100000 -> at most 0.5 cores
# cpu.max = 200000 100000 -> at most 2 cores
# layers: ['sha256:4f50c27db8e0', 'sha256:4c94ad0b5bd4']
# /bin/sh -> busybox | /app/server.py -> print('hi') | /etc/os-release -> None
