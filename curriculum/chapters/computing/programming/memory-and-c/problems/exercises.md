# Exercises MEM: Memory, pointers and C

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom. Assume LP64 (64-bit Linux or macOS) unless stated.

---

### MEM.1 🟢 Sizes and offsets
Give `sizeof` and every field offset for `struct p { char a; short b; char c; int d; }`. Then reorder the fields to minimise the size.

### MEM.2 🟢 Byte order
Write the four bytes of `int x = 0x12345678` in memory order on a little-endian and on a big-endian machine. Which byte does `*(char *)&x` read on each?

### MEM.3 🟢 Pointer arithmetic
`short s[8]; short *p = &s[2]; char *q = (char *)p;` How many bytes past `s` are `p + 3` and `q + 3`? Which elements do `p[-1]` and `*(p + 5)` refer to?

### MEM.4 🟢 Spot the bug
Name the bug in each, and say whether it is spatial or temporal:
(a) `char buf[8]; strcpy(buf, "overflowing");`
(b) `int *f(void) { int x = 1; return &x; }`
(c) `free(p); free(p);`
(d) `char *s = malloc(n); s = realloc(s, 2 * n);` when `realloc` fails.

### MEM.5 🟡 A safe string copy
Write `char *join(const char *a, const char *b)` returning a new heap string holding `a` followed by `b`. State who owns the result, and count the bytes you allocate.

### MEM.6 🟡 Arrays of structs
An array of 1,000,000 `struct a { char c; double x; int i; }` is summed over the `x` field. How many 64-byte cache lines does the loop touch? How many with the fields reordered? With a separate `double xs[1000000]`?

### MEM.7 🟡 Dangling through realloc
`int *a = malloc(4 * sizeof *a); int *p = &a[1]; a = realloc(a, 1000 * sizeof *a); *p = 7;` Explain why this may be a use-after-free even though no `free` appears, and connect it to iterator invalidation in dynamic arrays.

### MEM.8 🟡 Stack depth
A recursive C function uses 48 bytes per frame and the stack limit is 8 MiB. How deep can it recurse? Rewrite a recursive depth-first traversal of a degenerate (path-shaped) tree of $10^7$ nodes so that it cannot overflow the stack.

### MEM.9 🟡 Who owns it?
A function `struct node *find(struct list *l, int key)` returns a pointer into a linked list. Another, `struct node *pop(struct list *l)`, removes and returns the head. For each, should the caller free the result? Write the contract in one sentence each.

### MEM.10 🔴 Implement a bump allocator
Write an arena: `arena_init(size)`, `arena_alloc(n, align)` returning aligned memory by bumping an offset, and `arena_reset()` that frees everything at once. Why is it faster than `malloc` and immune to leaks of individual objects, and when is it the wrong tool?

### MEM.11 🟣 Padding theorem, converse
Theorem 1 shows decreasing alignment is optimal. Show that the order isn't unique, and give an example of fields where an order that is *not* sorted by alignment also achieves the minimum size.

### MEM.12 🟣 Alignment of the rounded size
Prove that with the layout rule of §7, every field of every element of an array of the struct is aligned, given that the array starts at a multiple of $A = \max_j a_j$.

### MEM.13 🔁 Why linked lists are slow
(Callback to arrays and lists.) A singly linked list of $n$ ints is built with one `malloc` per node. Count the bytes per node (value, next pointer, malloc's 16-byte header and rounding to 16), and compare the memory and the number of cache lines touched by a full traversal with an `int` array.

### MEM.14 💻 Catch them with a sanitizer
Compile the five programs of the tour's figure with `-fsanitize=address -g` and run them. Which does ASan report, with which error names? Which needs `ASAN_OPTIONS=detect_stack_use_after_return=1` (or is it already on by default in your compiler)?

---

## Solutions

<details><summary>MEM.1</summary>

`a` at 0; `b` (alignment 2) at 2; `c` at 4; `d` (alignment 4) at 8; end 12, alignment 4, size 12. Reordered `int d; short b; char a; char c;`: offsets 0, 4, 6, 7, end 8, size 8, the minimum $\lceil 8/4\rceil\cdot4$.
</details>

<details><summary>MEM.2</summary>

Little-endian: `78 56 34 12`; `*(char *)&x` reads `0x78`. Big-endian: `12 34 56 78`; it reads `0x12`.
</details>

<details><summary>MEM.3</summary>

`p` is 4 bytes past `s`; `p + 3` is 4 + 6 = 10 bytes past (shorts are 2 bytes). `q + 3` is 4 + 3 = 7 bytes past (chars are 1 byte). `p[-1]` is `s[1]`; `*(p + 5)` is `s[7]`, the last element.
</details>

<details><summary>MEM.4</summary>

(a) Stack buffer overflow (spatial): 12 bytes including `'\0'` into 8. (b) Dangling pointer to a dead stack frame (temporal). (c) Double free (temporal); it corrupts the allocator's free lists. (d) A leak: if `realloc` returns `NULL`, the original block is still allocated but `s` has been overwritten with `NULL`. Keep the result in a temporary until it is checked.
</details>

<details><summary>MEM.5</summary>

```c
char *join(const char *a, const char *b) {     // caller owns the result and must free it
    size_t la = strlen(a), lb = strlen(b);
    char *r = malloc(la + lb + 1);
    if (!r) return NULL;
    memcpy(r, a, la);
    memcpy(r + la, b, lb + 1);                 // includes b's '\0'
    return r;
}
```
Exactly `la + lb + 1` bytes. Using `memcpy` with known lengths avoids re-scanning for the terminator.
</details>

<details><summary>MEM.6</summary>

`struct a` is 24 bytes; the array is 24 MB, so the loop walks $24\times10^6/64 = 375{,}000$ lines (the `x` fields are spread over all of them). Reordered, 16 bytes: 250,000 lines. A separate `double` array: $8\times10^6/64 = 125{,}000$ lines, three times fewer than the original. This is the "struct of arrays" layout used by data-oriented and columnar code.
</details>

<details><summary>MEM.7</summary>

`realloc` may move the block: it allocates a new one, copies, and frees the old. `p` still points into the old, freed block, so `*p = 7` is a use-after-free. A C++ `std::vector` or a dynamic array has the same rule: a growth that reallocates invalidates every pointer, reference or iterator into it. Keep indices, not pointers, across operations that may grow the array.
</details>

<details><summary>MEM.8</summary>

$8\cdot2^{20}/48 \approx 174{,}762$ frames (fewer in practice, since `main` and the C runtime use some). For $10^7$ nodes, keep your own stack on the heap:
```c
struct node **st = malloc(cap * sizeof *st); size_t top = 0;
st[top++] = root;
while (top) { struct node *v = st[--top]; visit(v);
    for (each child c of v) { if (top == cap) grow(&st, &cap); st[top++] = c; } }
free(st);
```
Heap memory is limited only by RAM, and a frame here is one 8-byte pointer, not 48 bytes.
</details>

<details><summary>MEM.9</summary>

`find`: "Returns a pointer into the list, still owned by the list; valid until the node is removed; do not free it." `pop`: "Removes the head and transfers ownership of it to the caller, who must free it."
</details>

<details><summary>MEM.10</summary>

```c
static char *base; static size_t cap, off;
int arena_init(size_t n) { base = malloc(n); cap = n; off = 0; return base != NULL; }
void *arena_alloc(size_t n, size_t align) {          // align a power of two
    size_t o = (off + align - 1) & ~(align - 1);
    if (o + n > cap) return NULL;
    off = o + n; return base + o;
}
void arena_reset(void) { off = 0; }
```
Allocation is an add and a mask, with no headers or free lists; freeing everything is one assignment, so objects that die together (one request, one compiler pass, one frame of a game) can't leak individually. It is wrong when objects have unrelated lifetimes: memory is reclaimed only at reset, so long-lived arenas with short-lived objects grow without bound.
</details>

<details><summary>MEM.11</summary>

Any order works in which every field's offset (the sum of the sizes before it) is a multiple of its alignment, and the total rounds to the same value. Example: `char a, b; short s; int i;` gives offsets 0, 1, 2, 4 and size 8, the minimum $\lceil 8/4\rceil\cdot4 = 8$, though it is sorted by *increasing* alignment. Small fields can pack together to fill exactly the gap before a larger one.
</details>

<details><summary>MEM.12</summary>

Element $e$ starts at $b + e\cdot\text{size}$, where $A \mid b$ and $A \mid \text{size}$ (size is rounded up to $A$). So $A$ divides every element's start. Field $j$ is at start $+ o_j$; $a_j \mid A$ since both are powers of two and $a_j \le A$, so $a_j$ divides the element start, and $a_j \mid o_j$ by the placement rule. Hence $a_j$ divides the field's address.
</details>

<details><summary>MEM.13</summary>

A node is `{int value; struct node *next;}`: 4 + 4 padding + 8 = 16 bytes; glibc's `malloc` adds an 8-byte size header and rounds the chunk to a multiple of 16, so each node takes 32 bytes, against 4 for an array element: 8× the memory. A traversal touches one new cache line per node if nodes are scattered ($n$ lines), against $n/16$ lines for the array, and each line is a dependent load that can't be prefetched. That is the gap the arrays chapter measured.
</details>

<details><summary>MEM.14</summary>

Overflow: `stack-buffer-overflow` (or `heap-buffer-overflow` for the `malloc` version). Use-after-free: `heap-use-after-free`. Leak: `detected memory leaks` (LeakSanitizer, at exit; on by default on Linux). The dangling stack pointer: `stack-use-after-return`, which needs ASan's fake-stack mode (`ASAN_OPTIONS=detect_stack_use_after_return=1`); recent clang releases turn it on by default on Linux, so check your compiler's documentation. The correct program reports nothing.
</details>
