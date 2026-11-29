# Memory, pointers and C

In <Ref to="computing/programming/programming-fundamentals">programming fundamentals</Ref>,
objects were boxes and names were labels tied to them. This chapter opens the boxes. Memory is a
flat array of bytes; an object is a run of bytes at an address; a reference is an address stored in
other bytes; a frame is a slice of a region called the stack. C exposes all of it, which is why it
is fast, why it is dangerous, and why it is the right language for learning what every other
language hides.

## 1. Hook: the same fields, a third less memory

```c
struct a { char c; double x; int i; };   // sizeof 24
struct b { double x; int i; char c; };   // sizeof 16
```

A million `struct a`s take 24 MB; a million `struct b`s take 16 MB, and they fit 4 to a 64-byte
cache line instead of 2 or 3. Nothing about the data changed, only the order of the fields. To see
why, you need the rules for where bytes go, and once you have them, buffer overflows,
dangling pointers and leaks stop being mysterious.

## 2. Intuition: one long street of numbered houses

Memory is a street of houses, each holding one byte, numbered from 0 up to $2^{64} - 1$ (most of the
street is unbuilt). A variable is a run of consecutive houses. A pointer is a slip of paper with a
house number written on it, and the slip itself is kept in some other house.

The street has two neighbourhoods that matter. The **stack** is at the high end and grows downward:
every function call claims the next block of houses, and returning hands them back, in strict
last-in first-out order. The **heap** is lower down: you ask the allocator for $n$ houses anywhere,
and you must give them back yourself, in any order.

Every memory bug is a slip of paper used wrongly: a house number past the end of your run
(overflow), a number for houses already handed back (dangling pointer, use-after-free), houses never
handed back (leak), or handed back twice (double free).

## 3. Definitions

**Address and object.** Memory is an array of bytes; an **address** is an index into it. A C
**object** of type `T` occupies `sizeof(T)` consecutive bytes starting at its address. On the LP64
model used by 64-bit Linux and macOS: `char` 1 byte, `short` 2, `int` 4, `long`, `double` and
pointers 8.

**Alignment.** Each type has an **alignment** $A_T$, a power of two; an object of type `T` must start
at an address divisible by $A_T$. For the basic types, $A_T$ = `sizeof(T)`. A struct's alignment is
the largest alignment of its fields.

**Struct layout.** Fields are placed in declaration order; each starts at the smallest offset that is
at least the end of the previous field and a multiple of its alignment. The struct's size is the end
of the last field rounded up to the struct's alignment, so that consecutive elements of an array of
structs are all aligned. The skipped bytes are **padding**.

**Byte order.** A multi-byte integer is stored **little-endian** (least significant byte at the lowest
address: x86, ARM as normally configured) or **big-endian** (most significant first: network byte
order).

**Pointer.** A value of type `T *` is an address together with the static knowledge that a `T` lives
there. `&x` is the address of `x`; `*p` is the object at `p`. `NULL` is a pointer to no object.

**Pointer arithmetic.** For `T *p` and integer `i`, `p + i` is the address `p` plus `i * sizeof(T)`
bytes. It is defined only while the result stays within the same array (or one past its end).
Subtracting two pointers into the same array gives the number of elements between them.

**Arrays and decay.** `T a[n]` is $n$ consecutive `T`s. In almost every expression, `a` converts
(**decays**) to `&a[0]`, a `T *`; `a[i]` is defined as `*(a + i)`. A function parameter declared
`T a[]` is really `T *a`.

**Storage duration.** **Automatic** objects (locals) live in the current call's **stack frame**, from
entry to the block until it exits. **Allocated** objects come from `malloc(n)`, which returns a
pointer to $n$ bytes suitably aligned for any type (or `NULL` on failure), and live until passed to
`free`. **Static** objects (globals, `static` locals) live for the whole program.

**Undefined behaviour (UB).** An operation the C standard places no requirements on: reading or
writing outside an object, using an object after its lifetime ends, freeing a pointer twice or one
not from `malloc`, dereferencing `NULL`, signed integer overflow, and more. A compiler may assume UB
never happens, so a program that contains it can behave in any way at all.

## 4. Worked examples

### (a) Laying out a struct

`struct a { char c; double x; int i; }`. Field `c`: offset 0, size 1, ends at 1. Field `x`
(alignment 8): next multiple of 8 at or after 1 is 8, so 7 bytes of padding; `x` occupies 8–15.
Field `i` (alignment 4): offset 16, occupies 16–19. Struct alignment is 8, so the size is 20
rounded up to 24: 4 bytes of tail padding. Total padding 11 of 24 bytes.

`struct b { double x; int i; char c; }`: offsets 0, 8, 12; end 13; rounded up to 16. Padding 3.

### (b) Pointer arithmetic and indexing

```c
int a[4] = {10, 20, 30, 40};
int *p = a;          // a decays to &a[0]
p += 2;              // now 8 bytes further: &a[2]
printf("%d %d %d\n", *p, p[1], *(a + 3));   // 30 40 40
printf("%td\n", p - a);                      // 2 (elements, not bytes)
```

Because `a[i]` means `*(a + i)` and addition commutes, `2[a]` is legal C and equals `a[2]`: a joke
that shows indexing really is arithmetic on addresses.

### (c) Who frees what

```c
char *dup(const char *s) {               // returns a heap copy; the caller owns it
    char *t = malloc(strlen(s) + 1);     // +1 for the terminating '\0'
    if (t) strcpy(t, s);
    return t;
}
int main(void) {
    char *name = dup("Ada");
    puts(name);
    free(name);                          // the owner frees, once
}
```

The comment "the caller owns it" is part of `dup`'s contract: C has no way to state it in the type,
so it lives in documentation. Forgetting the `+ 1` writes the terminating zero one byte past the
block: a one-byte heap overflow that may corrupt the allocator's bookkeeping and crash much later.

## 5. Faded example

On LP64, find `sizeof(struct s)` for `struct s { short h; char c; long l; char d; int i; };`, and
find the smallest size over all field orders.

1. `h` at 0–1. `c` at offset $\underline{\quad}$. `l` needs alignment 8, so it starts at $\underline{\quad}$.
2. `d` at 16. `i` needs alignment 4: offset $\underline{\quad}$, ending at 24. The struct's alignment is 8, so its size is $\underline{\quad}$.
3. In decreasing alignment order (`l, i, h, c, d`) the fields end at $\underline{\quad}$, so the size is $\underline{\quad}$.

<details><summary>Answers</summary>

1. 2; 8 (5 bytes of padding after `c`). 2. 20; 24. 3. $8 + 4 + 2 + 1 + 1 = 16$ with no internal padding; 16 is already a multiple of 8, so the size is 16. Theorem 1 says no order does better.

</details>

## 6. Quick checks

1. `int *p = malloc(10 * sizeof *p);` How many bytes, and what is `p + 10`?
2. Why does `sizeof(a)` give 40 for `int a[10]` in `main`, but 8 inside `void f(int a[10])`?
3. Is returning a pointer to a `static` local variable a bug?
4. On a little-endian machine, what does `*(unsigned char *)&x` give for `int x = 258`?

<details><summary>Answers</summary>

1. 40 bytes (on LP64). `p + 10` is one past the end: legal to compute and compare, illegal to dereference.
2. In `main`, `a` is an array object of 40 bytes. As a parameter, `int a[10]` is adjusted to `int *a`, a pointer of 8 bytes; the 10 is ignored.
3. No: static objects live for the whole program, so the pointer stays valid. (But every call shares that one object, so the function isn't reentrant.)
4. $258 = 0x0102$, stored as `02 01 00 00`, so the first byte is 2.

</details>

## 7. Theory

### Struct layout, and the best field order

Let fields have sizes $s_1, \dots, s_k$ and alignments $a_1, \dots, a_k$, each $a_j$ a power of two
dividing $s_j$ (true for the basic types and for structs). The placement rule is

$$
o_1 = 0, \qquad o_j = \Big\lceil\frac{o_{j-1} + s_{j-1}}{a_j}\Big\rceil a_j, \qquad
\text{size} = \Big\lceil\frac{o_k + s_k}{A}\Big\rceil A, \quad A = \max_j a_j .
$$

**Theorem 1.** Sorting fields by decreasing alignment gives no internal padding and the smallest
possible size, $\lceil\sum_j s_j/A\rceil A$.

*Proof.* Lower bound first: any order uses at least $\sum s_j$ bytes, and the size is a multiple of
$A$, so it is at least $\lceil\sum s_j/A\rceil A$. Now sort so that $a_1 \ge a_2 \ge \dots \ge a_k$. We
show by induction that $o_j = \sum_{i<j}s_i$ is a multiple of $a_j$, so no padding is ever inserted.
Each earlier $s_i$ is a multiple of $a_i$, and $a_i$ is a power of two with $a_i \ge a_j$, so $a_j$
divides $a_i$, which divides $s_i$. So $a_j$ divides every $s_i$ with $i < j$, hence their sum. The
fields then end at $\sum s_j$ and the size is that rounded up to $A$, matching the lower bound. ∎

The compiler never reorders fields for you: C promises declaration order, because code and file
formats depend on exact offsets.

### Pointer arithmetic is array indexing

Within one array of `T`, the map $i \mapsto$ `a + i` is an isomorphism between integers
$0..n$ and positions, with `(a + i) + j == a + (i + j)` and `(a + i) - (a + j) == i - j`. That is all
"pointer arithmetic" is, and it is why a C array costs nothing beyond its elements: no length, no
header. The price is that **nothing checks bounds**. `a[n]` computes a valid-looking address and
reads whatever lives there. The <a href="/computing/data-structures/arrays-and-lists/">arrays chapter</a>
used exactly this layout to explain why arrays have $O(1)$ indexing and good locality.

### The stack: allocation by moving one pointer

The stack is a contiguous region with a **stack pointer** register marking its top (on x86-64 it
grows toward lower addresses). A call pushes the return address, then the callee subtracts its
frame size from the stack pointer to reserve room for locals and saved registers; returning adds it
back and jumps to the saved return address. So allocating and freeing a frame is $O(1)$, two
instructions, whatever the frame holds, and frees are automatically in LIFO order.

The cost is the lifetime rule. A frame is reused by the very next call, so a pointer into a dead
frame (the "dangling" program in the tour) reads whatever the next function stored there. The stack
is also small: 8 MB by default for the main thread on Linux. The sim measures 48 bytes per frame for
a tiny recursive C function compiled without optimisation, so about 170,000 nested calls fit before a
**stack overflow** (a segmentation fault). Deep recursion in C needs an explicit stack on the heap.

### The heap: malloc, free and ownership

`malloc` manages the heap as blocks, each with a small header recording its size. Freed blocks go on
**free lists**; `malloc(n)` reuses a free block of a suitable size, splitting it if needed, and asks
the operating system for more memory only when none fits. Two consequences:

- **Fragmentation.** Free memory can be split into pieces too small to satisfy a request although
  the total is large. Allocators use size classes and coalesce neighbouring free blocks to limit it.
- **Freed memory is reused quickly.** A freed block of size $n$ is the first candidate for the next
  request of size $n$, which is why the tour's use-after-free program sees `p` and `r` alias.

Correct manual memory management is a discipline, which the following rule captures.

**Ownership rule.** At every moment each live heap block has exactly one **owner** (a variable, a
struct field, a data structure) responsible for freeing it. Ownership can be passed (a function
returning a fresh block passes it to its caller) but never shared. The owner frees the block exactly
once, after the last use of any pointer into it, and no pointer into it is used afterwards.

Under the rule, there are no leaks (every block has an owner, who frees it), no double frees (only
the owner frees), and no use-after-free (nothing is used after the free). C can't check the rule.
C++ encodes it in `std::unique_ptr`; Rust's compiler checks it, with borrowing for temporary
non-owning access; garbage-collected languages drop it entirely by freeing a block once no
reference to it remains, at the price of collector work and less control over when memory returns.

### A taxonomy of memory bugs

| Bug | Kind | What happens | Typical cause |
|---|---|---|---|
| Buffer overflow | spatial | read or write past an object's end | missing bounds check, off-by-one, `strcpy` |
| Use-after-free | temporal | access a block after `free` | a second, forgotten pointer |
| Dangling stack pointer | temporal | access a local after its function returns | returning `&local` |
| Double free | temporal | `free` the same block twice | two owners |
| Memory leak | waste | block never freed | lost last pointer |
| Null dereference | — | access through `NULL` | unchecked `malloc` or lookup |
| Uninitialised read | — | read a local before writing it | locals aren't zeroed |

**Spatial** bugs break the bounds of an object; **temporal** bugs break its lifetime. Both are UB, and
both are exploitable: overwriting a saved return address on the stack is the classic stack-smashing
attack, and a use-after-free lets an attacker who controls the new occupant of a block make the
program treat attacker data as one of its own objects.

### How sanitizers catch them

AddressSanitizer (`-fsanitize=address` in gcc and clang) maps every 8 bytes of memory to one byte of
**shadow memory** recording how many of them are addressable. It surrounds every heap block, stack
array and global with poisoned **redzones**, puts freed blocks in a **quarantine** so they aren't
reused immediately, and makes the compiler check the shadow byte before every load and store. An
overflow lands in a redzone, a use-after-free hits a quarantined block, and either is reported with
both stacks: where the bad access happened and where the memory was allocated and freed. At exit it
reports unreachable blocks as leaks. The program runs about 2× slower: a testing tool, not a
production one. The sim compiles all four bugs and shows ASan naming each.

## 8. Pitfalls

- **Off-by-one on strings.** `malloc(strlen(s))` forgets the `'\0'`; use `strlen(s) + 1`.
- **Unbounded string functions.** `strcpy`, `strcat`, `sprintf` and `gets` write until the source ends. Use length-taking versions (`snprintf`, `memcpy` with a checked size), and never `gets`.
- **`sizeof` of a decayed array.** Inside a function, `sizeof(a)/sizeof(a[0])` on a parameter gives the pointer size over the element size, not the length. Pass `n`.
- **Not checking `malloc`.** It returns `NULL` when it fails.
- **Freeing and keeping the pointer.** Set it to `NULL` after `free`, so a later use crashes loudly instead of corrupting memory.
- **Reading uninitialised locals.** Automatic variables hold whatever bytes were there before. Initialise them.
- **Assuming a layout.** Struct padding, `long` size (4 bytes on 64-bit Windows) and byte order differ between platforms; use `offsetof`, fixed-width types like `int32_t`, and explicit byte order for files and networks.

## 9. Simulation

[`sims/memory.py`](/computing/programming/memory-and-c/sims/memory/) uses Python's `ctypes` to print
the LP64 sizes, the four struct layouts from §1, §4 and §7 with their offsets, the byte order of
`0x01020304` and pointer arithmetic on `int` and `double` arrays. If a C compiler is installed it
then compiles small programs: one confirms that stack addresses lie above heap addresses, which lie
above globals, and measures the stack used per frame of a recursive function; four others contain a
heap overflow, a use-after-free, a 300-byte leak and a stack buffer overflow, and AddressSanitizer
reports each by name.

## 12. Connections

- **← <Ref to="computing/programming/programming-fundamentals">programming fundamentals</Ref>:** frames, references and the call stack, now as bytes.
- **→ <a href="/computing/data-structures/arrays-and-lists/">arrays and lists</a>:** contiguous arrays versus linked nodes, and why the layout decides speed.
- **→ <Ref to="computing/architecture/caches-and-memory-hierarchy">caches and the memory hierarchy</Ref>:** cache lines, locality, and why struct size matters.
- **→ <Ref to="computing/security/software-vulnerabilities">software vulnerabilities</Ref>:** how overflows and use-after-free become exploits, and the defences (canaries, ASLR, non-executable stacks).
- **→ <a href="/computing/os/virtual-memory/">virtual memory</a>:** paging, which gives each process its own street of addresses.

## Further reading

- Kernighan and Ritchie, *The C Programming Language* (2nd ed.), ch. 5–6: pointers, arrays and structures from the source.
- Bryant and O'Hallaron, *Computer Systems: A Programmer's Perspective* (3rd ed.), ch. 2 (representations and byte order), §3.8–3.10 (arrays, structs, alignment and buffer overflows in machine code), §9.9–9.11 (how `malloc` works and common memory bugs).
- Seacord, *Effective C* (2nd ed.), ch. 2 and 6: object lifetimes and dynamic memory, with the undefined behaviours named.
- Serebryany et al., "AddressSanitizer: A Fast Address Sanity Checker" (USENIX ATC 2012): how the shadow memory works.
