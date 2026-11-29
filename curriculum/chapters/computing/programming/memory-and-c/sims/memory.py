"""Memory, pointers and C: layouts, addresses and memory bugs, measured.

Run: python3 memory.py
Parts 1-3 use only Python's ctypes. Part 4 compiles small C programs if a C compiler is installed,
and uses AddressSanitizer (gcc or clang, -fsanitize=address) to catch the bugs of section 8.
"""
import ctypes, os, shutil, struct, subprocess, sys, tempfile

# 1. Sizes, alignment and padding (x86-64 / arm64 Linux, the LP64 model).
print("sizes:", {t.__name__: ctypes.sizeof(t) for t in (ctypes.c_char, ctypes.c_short, ctypes.c_int, ctypes.c_long, ctypes.c_double, ctypes.c_void_p)})

class CIC(ctypes.Structure):
    _fields_ = [("c", ctypes.c_char), ("i", ctypes.c_int), ("d", ctypes.c_char)]
class ICC(ctypes.Structure):
    _fields_ = [("i", ctypes.c_int), ("c", ctypes.c_char), ("d", ctypes.c_char)]
class CDI(ctypes.Structure):
    _fields_ = [("c", ctypes.c_char), ("x", ctypes.c_double), ("i", ctypes.c_int)]
class DIC(ctypes.Structure):
    _fields_ = [("x", ctypes.c_double), ("i", ctypes.c_int), ("c", ctypes.c_char)]
for S in (CIC, ICC, CDI, DIC):
    offs = {f: getattr(S, f).offset for f, _ in S._fields_}
    print(f"struct {S.__name__}: sizeof {ctypes.sizeof(S)}, offsets {offs}, alignment {ctypes.alignment(S)}")

# 2. Byte order.
print("byte order:", sys.byteorder, "| 0x01020304 in memory:", struct.pack("=I", 0x01020304).hex(" "))

# 3. Pointer arithmetic: p + i advances i * sizeof(*p) bytes.
ai = (ctypes.c_int * 4)(10, 20, 30, 40)
ad = (ctypes.c_double * 4)()
base_i, base_d = ctypes.addressof(ai), ctypes.addressof(ad)
print("int a[i] offsets:", [ctypes.addressof(ai) + i * ctypes.sizeof(ctypes.c_int) - base_i for i in range(4)],
      "| double offsets:", [i * ctypes.sizeof(ctypes.c_double) for i in range(4)])
p = ctypes.cast(ai, ctypes.POINTER(ctypes.c_int))
print("p[2] =", p[2], "| *(p + 3) =", p[3])

# Python objects, by contrast: a list stores 8-byte references to boxed ints.
print("python: getsizeof(1) =", sys.getsizeof(1), "| list of 1000 ints:", sys.getsizeof(list(range(1000))), "bytes of references,",
      "plus the int objects themselves")

# 4. C programs, compiled and run.
cc = shutil.which("cc") or shutil.which("gcc") or shutil.which("clang")
if not cc:
    print("no C compiler: skipping part 4")
    sys.exit(0)

PROGS = {
"layout": r'''
#include <stdio.h>
#include <stdlib.h>
int g = 1;
long depth_probe(int d, char *first) { char here; if (d == 0) return first - &here; return depth_probe(d - 1, first); }
int main(void) {
    int local; int *heap = malloc(sizeof *heap);
    char top; long used = depth_probe(1000, &top);
    printf("stack local above heap block: %d\n", (char *)&local > (char *)heap);
    printf("heap block above global: %d\n", (char *)heap > (char *)&g);
    printf("stack bytes for 1000 nested calls: %ld (%.0f per frame)\n", used, used / 1000.0);
    free(heap); return 0;
}''',
"overflow": r'''
#include <stdlib.h>
int main(void) { int *a = malloc(4 * sizeof *a); for (int i = 0; i <= 4; i++) a[i] = 0; free(a); return 0; }''',
"uaf": r'''
#include <stdio.h>
#include <stdlib.h>
int main(void) { int *p = malloc(sizeof *p); *p = 5; free(p); printf("%d\n", *p); return 0; }''',
"leak": r'''
#include <stdlib.h>
#include <string.h>
void work(void) { char *buf = malloc(100); strcpy(buf, "hi"); }
int main(void) { for (int i = 0; i < 3; i++) work(); return 0; }''',
"stack_overflow": r'''
int main(void) { int secret = 1234; int a[4]; for (int i = 0; i <= 4; i++) a[i] = 0; return secret == 1234 ? 0 : 1; }''',
}
with tempfile.TemporaryDirectory() as d:
    def build_run(name, flags):
        src, exe = os.path.join(d, name + ".c"), os.path.join(d, name)
        open(src, "w").write(PROGS[name])
        r = subprocess.run([cc, *flags, "-o", exe, src], capture_output=True, text=True)
        if r.returncode:
            return None, r.stderr
        env = dict(os.environ, ASAN_OPTIONS="detect_leaks=1")
        out = subprocess.run([exe], capture_output=True, text=True, env=env)
        return out, None
    out, err = build_run("layout", ["-O0"])
    print(out.stdout.strip() if out else "layout: compile failed")
    for name in ("overflow", "uaf", "leak", "stack_overflow"):
        out, err = build_run(name, ["-O0", "-g", "-fsanitize=address", "-fno-omit-frame-pointer"])
        if out is None:
            print(f"{name}: AddressSanitizer unavailable ({err.strip().splitlines()[-1] if err else '?'})")
            continue
        kinds = [k for k in ("heap-buffer-overflow", "heap-use-after-free", "detected memory leaks", "stack-buffer-overflow") if k in out.stderr]
        leak = [l.strip() for l in out.stderr.splitlines() if l.startswith("SUMMARY")]
        print(f"{name}: exit {out.returncode}; ASan reports {kinds}; {leak[0].replace(d + os.sep, '') if leak else ''}")
