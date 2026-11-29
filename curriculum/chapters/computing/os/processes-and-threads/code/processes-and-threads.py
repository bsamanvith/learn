from collections import deque

# A toy kernel. A program is a list of instructions; a process is (program, pc, registers).
# fork copies the whole process, exec replaces its program, and the scheduler is round robin.
class Proc:
    def __init__(self, pid, parent, prog, regs=None, pc=0):
        self.pid, self.parent, self.prog, self.pc = pid, parent, prog, pc
        self.regs = dict(regs or {})
        self.state, self.code, self.kids = "ready", None, []

class Kernel:
    def __init__(self, programs, quantum=3):
        self.programs, self.quantum = programs, quantum
        self.procs, self.ready, self.next_pid = {}, deque(), 100
        self.out, self.switches, self.syscalls, self.steps = [], 0, 0, 0

    def spawn(self, prog, parent=None, regs=None, pc=0):
        p = Proc(self.next_pid, parent, prog, regs, pc); self.next_pid += 1
        self.procs[p.pid] = p; self.ready.append(p)
        if parent: parent.kids.append(p)
        return p

    def syscall(self, p, ins):                    # runs "in kernel mode"
        self.syscalls += 1
        op = ins[0]
        if op == "fork":                          # child gets 0, parent gets the child's pid
            c = self.spawn(p.prog, p, p.regs, p.pc + 1); c.regs[ins[1]] = 0; p.regs[ins[1]] = c.pid
        elif op == "exec":
            p.prog, p.pc, p.regs = self.programs[ins[1]], -1, {}
        elif op == "write":
            self.out.append(f"{p.pid}: {ins[1]}")
        elif op == "getpid":
            p.regs[ins[1]] = p.pid
        elif op == "exit":
            p.state, p.code = "zombie", ins[1]   # stays a zombie until the parent waits
            if p.parent and p.parent.state == "waiting": p.parent.state = "ready"; self.ready.append(p.parent)
            return "stop"
        elif op == "wait":
            z = [c for c in p.kids if c.state == "zombie"]
            if z: p.regs[ins[1]] = z[0].code; z[0].state = "reaped"; p.kids.remove(z[0])
            elif p.kids: p.state = "waiting"; return "block"   # retry this instruction when woken
            else: p.regs[ins[1]] = -1

    def run(self):
        while self.ready:
            p = self.ready.popleft(); p.state = "running"; self.switches += 1
            for _ in range(self.quantum):
                ins = p.prog[p.pc]; op = ins[0]; self.steps += 1
                if op == "set": p.regs[ins[1]] = ins[2]
                elif op == "add": p.regs[ins[1]] += ins[2]
                elif op == "blt":                 # branch if reg < value
                    if p.regs[ins[1]] < ins[2]: p.pc = ins[3] - 1
                elif op == "bnz":
                    if p.regs[ins[1]] != 0: p.pc = ins[2] - 1
                else:
                    r = self.syscall(p, ins)
                    if r == "stop": break
                    if r == "block": break
                p.pc += 1
            else:
                p.state = "ready"; self.ready.append(p)
        return self

# for (i = 0; i < 3; i++) fork();  printf("hi");
loop = [("set", "i", 0), ("fork", "r"), ("add", "i", 1), ("blt", "i", 3, 1), ("write", "hi"), ("exit", 0)]
k = Kernel({"loop": loop}); k.spawn(loop); k.run()
print(f"fork loop: {len(k.out)} lines of 'hi' from pids {sorted(int(s.split(':')[0]) for s in k.out)}")

# A shell: fork; the child execs 'ls', the parent waits for it and reads the exit status.
ls = [("getpid", "me"), ("write", "listing files"), ("exit", 7)]
shell = [("write", "$ ls"), ("fork", "r"), ("bnz", "r", 4), ("exec", "ls"), ("wait", "status"), ("write", "child done"), ("exit", 0)]
k = Kernel({"ls": ls}); k.spawn(shell); k.run()
print("shell:", k.out, "| parent got status", k.procs[100].regs["status"])
print(f"syscalls {k.syscalls}, instructions {k.steps}, dispatches {k.switches}")

# Round robin overhead: q ms of work per c ms of switching.
for q in [0.1, 1, 10, 100]:
    c, n = 0.02, 4
    print(f"quantum {q:>5} ms: useful {100 * q / (q + c):5.1f}%, worst wait {(n - 1) * (q + c):7.2f} ms")

# fork loop: 8 lines of 'hi' from pids [100, 101, 102, 103, 104, 105, 106, 107]
# shell: ['100: $ ls', '101: listing files', '100: child done'] | parent got status 7
# syscalls 10, instructions 12, dispatches 5
# quantum   0.1 ms: useful  83.3%, worst wait    0.36 ms
# quantum     1 ms: useful  98.0%, worst wait    3.06 ms
# quantum    10 ms: useful  99.8%, worst wait   30.06 ms
# quantum   100 ms: useful 100.0%, worst wait  300.06 ms
