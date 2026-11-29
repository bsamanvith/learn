# Programming fundamentals

The tour built a working model of a running program: objects with types, names bound to them,
control flow that picks the next statement, functions that run in fresh frames, and a stack of
frames that makes recursion possible. This text makes that model precise enough to predict what
any short Python program does, then proves things about programs: why a loop is correct, why a
recursive function is correct, and how many steps each takes.

Python is the language here because its model is small and visible, but the ideas (binding,
scope, invariants, the call stack) carry over to every language you'll meet.

## 1. Hook: three programs that surprise people

```python
a = [1, 2, 3]; b = a; b.append(4); print(a)          # [1, 2, 3, 4]
fs = [lambda: i for i in range(3)]; print([f() for f in fs])   # [2, 2, 2]
def add(x, acc=[]): acc.append(x); return acc
print(add(1), add(2))                                  # [1, 2] [1, 2]
```

Each output follows from one rule, and each looks like a bug if you hold the wrong model. The
first: assignment binds a name, it doesn't copy. The second: a closure captures the variable `i`,
which ends at 2. The third: a default value is evaluated once, when `def` runs, and every call shares
that one list. After this chapter, all three should look obvious.

## 2. Intuition: labels on boxes, and a stack of notepads

Picture memory as a heap of **boxes** (objects). Each box has a type written on it and contents
inside. A **name** is a label on a string tied to a box. Assignment `x = e` builds or finds the box
for `e` and ties the label `x` to it; the old box is untouched. Two labels can hang on one box.
If the box's contents can change (a list), both labels see the change.

Picture a function call as a fresh **notepad** where the function writes its local names. Calling
another function puts a new notepad on top; returning tears the top one off. Only the top notepad is
being written on. The pile is the **call stack**, and its height is how deep the calls are nested.

The picture's limit: it says nothing about how many bytes a box takes or where it lives. That is
<a href="/computing/programming/memory-and-c/">the next chapter</a>, where boxes become addresses
and labels become pointers.

## 3. Definitions

**Object, type, identity.** Every value is an object with an *identity* (`id(x)`, fixed for its
lifetime), a *type* (`type(x)`, which fixes the allowed operations), and a *value*. An object is
**mutable** if its value can change in place (list, dict, set) and **immutable** otherwise (int,
float, str, tuple, frozenset). `x is y` compares identities; `x == y` compares values.

**Binding.** A *name* is bound to an object by assignment, by `def` and `class`, by `import`, by
`for` targets, and by parameter passing. Assignment never copies an object; to copy, ask for it
(`list(a)`, `a.copy()`, `copy.deepcopy(a)`).

**Scope.** A *scope* is a mapping from names to objects. A function call creates a new local scope
(its frame). A name used in a function is resolved by **LEGB**: Local, then Enclosing functions,
then Global (the module), then Built-in. A name assigned anywhere in a function body is local to
the whole body, unless declared `global` or `nonlocal`.

**Control flow.** Statements execute in sequence. `if/elif/else` selects one branch; `while c:`
repeats its body while `c` is truthy; `for x in it:` binds `x` to each item of an iterable in turn;
`break` and `continue` leave or restart the innermost loop; `return` leaves the function; `raise`
transfers control to the nearest enclosing handler `try ... except E:` whose `E` matches.

**Truthiness.** `False`, `None`, zero of any numeric type and empty containers are falsy; everything
else is truthy. `a and b` returns `a` if `a` is falsy, else `b`; `a or b` returns `a` if `a` is truthy,
else `b`. Both **short-circuit**: `b` isn't evaluated unless needed.

**Function call.** Evaluating `f(e1, ..., ek)` evaluates the arguments to objects $o_1, \dots, o_k$,
pushes a new frame for `f`, binds the parameters to $o_1, \dots, o_k$ (Python passes object
references, sometimes called *call by sharing*), runs the body, and pops the frame on `return` (or
at the end of the body, returning `None`).

**Closure.** A function object defined inside another function keeps references to the
*variables* (cells) of the enclosing scope that it uses, not to their values at definition time.

**Recursion.** A function is *recursive* if its body calls itself, directly or through others. A
recursive definition needs one or more **base cases** answered without recursion, and recursive
cases that call on inputs strictly smaller in some well-founded measure.

**Loop invariant.** For a loop `while c: body`, an *invariant* is a predicate $I$ on the program
state such that $I$ holds before the loop, and $I \wedge c$ before the body implies $I$ after it.

## 4. Worked examples

### (a) Tracing names and objects

```python
xs = [[0] * 2] * 2      # a list holding the same inner list twice
xs[0][0] = 9
print(xs)               # [[9, 0], [9, 0]]
```

`[0] * 2` builds one list `[0, 0]`. `[...] * 2` builds an outer list with two references to *that
same* inner list. Writing through `xs[0]` changes the one inner list, and `xs[1]` is the same object.
The fix builds a new inner list per row: `[[0] * 2 for _ in range(2)]`. (Multiplying `[0]` was fine:
ints are immutable, so sharing them can't go wrong.)

### (b) Euclid's algorithm, proved

```python
def gcd(a, b):            # precondition: a, b ≥ 0 integers, not both 0
    while b != 0:
        a, b = b, a % b
    return a
```

*Invariant* $I$: $\gcd(a, b) = \gcd(a_0, b_0)$, and $a, b \ge 0$. It holds initially. If it holds and
$b \ne 0$, the new pair is $(b, a \bmod b)$, and any common divisor of $a$ and $b$ divides
$a \bmod b = a - \lfloor a/b\rfloor b$, and conversely any common divisor of $b$ and $a \bmod b$ divides
$a$. So the sets of common divisors agree and $\gcd$ is unchanged. *Termination*: $b$ is a
non-negative integer and $a \bmod b < b$, so $b$ strictly decreases. *Exit*: $b = 0$ and $I$ give
$\gcd(a_0, b_0) = \gcd(a, 0) = a$.

On $(1071, 462)$: $(1071, 462) \to (462, 147) \to (147, 21) \to (21, 0)$, three iterations, answer 21.

### (c) Counting the calls of naive Fibonacci

```python
def fib(n): return n if n <= 1 else fib(n - 1) + fib(n - 2)
```

Let $C(n)$ be the number of calls `fib(n)` makes, including itself. Then $C(0) = C(1) = 1$ and
$C(n) = 1 + C(n - 1) + C(n - 2)$. Adding 1 to both sides, $C(n) + 1 = (C(n-1) + 1) + (C(n-2) + 1)$:
$C + 1$ satisfies the Fibonacci recurrence, with $C(0) + 1 = C(1) + 1 = 2 = 2F_1 = 2F_2$. So
$C(n) + 1 = 2F_{n+1}$, that is $C(n) = 2F_{n+1} - 1$. For $n = 25$: $2\cdot 121{,}393 - 1 = 242{,}785$
calls to compute 26 distinct values. Since $F_{n} \approx \varphi^n/\sqrt5$ with
$\varphi = (1 + \sqrt5)/2 \approx 1.618$, the time is $\Theta(\varphi^n)$. The stack, though, is never more
than $n$ frames deep, because each call waits on at most one child at a time.

## 5. Faded example

Prove that this function returns $x^n$ for every integer $n \ge 0$, and count its multiplications.

```python
def power(x, n):
    if n == 0: return 1
    h = power(x, n // 2)
    return h * h * x if n % 2 else h * h
```

1. Base case: $n = 0$ returns $\underline{\quad}$, which is $x^0$.
2. Inductive step: assume `power(x, m)` returns $x^m$ for all $m < n$. With $m = \lfloor n/2\rfloor < n$, $h = x^{\lfloor n/2\rfloor}$, and $h^2 = x^{\underline{\quad}}$, which is $x^n$ if $n$ is even and $x^{n-1}$ if $n$ is odd.
3. Each level does 1 or 2 multiplications, and $n$ is halved each time, so there are $\underline{\quad}$ levels with $n \ge 1$.

<details><summary>Answers</summary>

1. 1. 2. $2\lfloor n/2\rfloor$; for odd $n$ the extra factor $x$ gives $x^n$. 3. $\lfloor\log_2 n\rfloor + 1$ (the number of bits of $n$), so at most $2(\lfloor\log_2 n\rfloor + 1)$ multiplications, reached when every bit of $n$ is 1: for $n = 2^{20} - 1$, exactly 40. Compare $n - 1 = 1{,}048{,}574$ for the naive loop.

</details>

## 6. Quick checks

1. After `t = (1, [2])`, can `t[1].append(3)` succeed? Is `t` then "changed"?
2. Why does `x = x + 1` inside a function, with `x` only defined globally, raise `UnboundLocalError`?
3. What does `[] or "empty"` evaluate to? And `0 and 1/0`?
4. Why is the stack for naive `fib(n)` only $n$ frames deep although there are exponentially many calls?

<details><summary>Answers</summary>

1. Yes. The tuple is immutable (it always refers to the same two objects), but the list inside is mutable. `t` now prints `(1, [2, 3])`, so a tuple holding a list can't be a dict key.
2. The assignment makes `x` local to the whole function body, so the right-hand side reads the local `x` before it has been bound.
3. `"empty"` (the empty list is falsy, so `or` returns its right operand). `0`, and `1/0` never runs: `and` short-circuits.
4. A call's frame is on the stack only while it runs; `fib(n)` calls `fib(n-1)` to completion, popping all its frames, before calling `fib(n-2)`. The stack holds one root-to-node path of the call tree, and the tree has depth $n$.

</details>

## 7. Theory

### Loops: the invariant theorem

**Theorem 1 (loop correctness).** Let `while c: body` start in a state satisfying $I$. Suppose
(i) whenever $I$ and $c$ hold, running `body` terminates in a state satisfying $I$, and (ii) there is
an integer-valued $v$ with $I \wedge c \Rightarrow v \ge 0$, and each run of `body` from a state with
$I \wedge c$ strictly decreases $v$. Then the loop terminates, in a state satisfying $I \wedge \neg c$.

*Proof.* By induction on $k$, after $k$ iterations $I$ holds (base: given; step: (i)). If the loop ran
forever, the values of $v$ before each iteration would be a strictly decreasing infinite sequence
of non-negative integers, which doesn't exist. So it stops, and it stops only when $c$ is false. ∎

The art is choosing $I$: strong enough that $I \wedge \neg c$ implies the answer, weak enough to be
true at the start. For binary search the invariant is "if the target is anywhere, it is in
`a[lo..hi]`"; for selection sort it is "`a[:i]` holds the $i$ smallest items in order".

### Recursion: correctness by induction

**Theorem 2 (recursive correctness).** Let $f$ be recursive, and let $\mu$ be a measure from inputs
to the natural numbers (or any well-founded order). If (i) on every input that is a base case,
$f$ returns the correct answer without recursing, and (ii) on every other input $x$, $f$ calls itself
only on inputs $y$ with $\mu(y) < \mu(x)$, and returns the correct answer *provided* those calls do,
then $f$ terminates and is correct on every input.

*Proof.* Strong induction on $\mu(x)$: <Ref to="math/proof/induction#recursion">the recursion section
of induction</Ref> proves exactly this shape of statement. A minimal counterexample $x$ can't be a
base case by (i), and by (ii) all its recursive calls are on smaller inputs, which are correct by
minimality, so $f(x)$ is correct too. ∎

The "recursion fairy" view (Erickson): when writing the recursive case, *assume* the recursive
calls work, and only check that you combine their answers correctly and that the inputs shrink.
Tracing every call in your head is unnecessary and, for trees of calls, impossible.

### What a call costs

Each call does some local work and pushes one frame. So for a recursive function:

- **time** = sum over all calls of their local work, which is $\Theta(\text{number of calls})$ when each does $O(1)$ work;
- **space** = the maximum depth of the call stack, times the frame size, plus any data it allocates.

The calls form a **call tree** (the tour's figure). Time is its size; space is its height. For
`fact(n)` the tree is a path: $n$ calls, depth $n$. For `fib(n)`: $2F_{n+1} - 1$ calls, depth $n$.
For `power(x, n)`: $\lfloor\log_2 n\rfloor + 2$ calls (counting the base case), depth the same. The
<a href="/computing/algorithms/complexity/">complexity chapter</a> solves the recurrences these trees produce.

### Euclid is fast: Lamé's theorem

**Theorem 3 (Lamé, 1844).** If Euclid's loop runs $k \ge 1$ iterations on $a > b \ge 1$, then
$a \ge F_{k+2}$ and $b \ge F_{k+1}$.

*Proof.* Induction on $k$. For $k = 1$: $b \ge 1 = F_2$ and $a > b$ gives $a \ge 2 = F_3$. For $k > 1$:
the first iteration produces $(b, r)$ with $r = a \bmod b \ge 1$ (else the loop would stop after one
iteration), and the remaining $k - 1$ iterations run on $b > r \ge 1$, so by induction
$b \ge F_{k+1}$ and $r \ge F_k$. Then $a = qb + r \ge b + r \ge F_{k+1} + F_k = F_{k+2}$. ∎

So the number of iterations is at most about $\log_\varphi a \approx 2.08\ln a$: about 4.8 per decimal digit.
Consecutive Fibonacci numbers are the worst case: $\gcd(F_{21}, F_{20}) = \gcd(10946, 6765)$ takes 19
iterations, against 3 for $(1071, 462)$.

### Closures and the scope rules

Python decides at compile time which names are local to a function: those assigned in its body.
Everything else is looked up when the line runs, in the enclosing function scopes and then the
module and built-ins. A closure therefore holds a reference to the enclosing *variable*, and sees
its latest value. In `[lambda: i for i in range(3)]`, all three lambdas share the comprehension's
single variable `i`, which is 2 when they finally run. Binding the value at definition time needs a
new scope per lambda; the idiom `lambda i=i: i` uses a default argument, which *is* evaluated at
definition time, the same rule that makes the mutable default argument of §1 a trap.

## 8. Pitfalls

- **Aliasing a mutable object.** `b = a` and `[[0] * n] * m` share objects. Copy explicitly when you mean a copy; `copy.deepcopy` for nested structures.
- **Mutable default arguments.** `def f(acc=[])` shares one list across calls. Use `acc=None` and create the list inside.
- **Modifying a list while iterating over it.** Removing items shifts the rest and skips elements. Build a new list instead.
- **Comparing floats with `==`.** Use a tolerance, `math.isclose(a, b)`, or exact types (`fractions.Fraction`, integers in cents).
- **`is` for value comparison.** `x is 1000` may be false even when `x == 1000`; `is` is for identity and singletons like `None`.
- **Recursion without a reachable base case**, or with a case that doesn't shrink: `RecursionError` after 1,000 frames.
- **Late-binding closures** in loops: capture the value with a default argument or `functools.partial`.

## 9. Simulation

[`sims/fundamentals.py`](/computing/programming/programming-fundamentals/sims/fundamentals/) runs
every snippet in this chapter: aliasing versus copying, the float and integer facts, late-binding
closures and the mutable default; counts naive Fibonacci's calls for $n = 5, 10, 20, 25$ and checks
them against $2F_{n+1} - 1$; confirms memoised `fib(30)` makes 31 distinct calls; hits the recursion
limit; counts fast power's multiplications against $2(\lfloor\log_2 n\rfloor + 1)$; traces Euclid on
$(1071, 462)$ and on consecutive Fibonacci numbers; and counts Tower of Hanoi moves.

## 12. Connections

- **← <Ref to="math/proof/induction#recursion">induction</Ref>:** recursive functions are proved correct, and loops are proved correct through invariants, by induction.
- **→ <a href="/computing/programming/memory-and-c/">memory and C</a>:** what objects, references and frames are in bytes and addresses.
- **→ <a href="/computing/algorithms/complexity/">complexity</a>:** counting calls and solving the recurrences they produce.
- **→ <a href="/computing/algorithms/dynamic-programming/">dynamic programming</a>:** memoised recursion, the cure for Fibonacci's repeated calls.
- **→ <a href="/computing/programming/functional-programming/">functional programming</a>:** functions as values, closures and recursion taken as the main tools.
- **→ <a href="/computing/programming/testing-and-debugging/">testing and debugging</a>:** turning invariants into assertions and tests.

## Further reading

- Downey, *Think Python* (3rd ed., free online), ch. 1–7 and 10: values, functions, conditionals, recursion and iteration, gently.
- Abelson and Sussman, *Structure and Interpretation of Computer Programs*, §1.1–1.3: recursive and iterative processes, and procedures as values.
- The Python Language Reference, §4.2 "Naming and binding": the exact scope rules.
- Erickson, *Algorithms*, ch. 1: recursion as reduction, the recursion fairy, and the Tower of Hanoi.
