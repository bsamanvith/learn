from b6 import theory
theory('context-free-grammars','cs-stack-trace','Follow the unmatched opening brackets',
'Why does (()) balance while ())( fails? A stack records exactly which opening brackets still need partners.',
[('Build a word from its outer pair','A context-free production replaces one variable wherever it occurs.',"""Let S generate balanced parentheses. Use the two productions S → (S)S and S → ε, where ε denotes the empty word. The first S inside the brackets generates their contents, while the trailing S generates the rest. To derive ()(), expand the outer rule, empty its inner S, expand the trailing S and empty both remaining variables. At each step one variable is replaced. The terminal yield of the finished tree is the word.

Every generated word balances: the rules preserve nonnegative prefix balance and end at zero. Conversely, a nonempty balanced word splits uniquely at the first return to zero. Its inside and remainder are shorter balanced words. Induction proves completeness and gives one parse tree for each balanced word."""),
('Two trees with one yield','A grammar is ambiguous when at least one terminal string has two distinct parse trees.',"""With E → E + E or E × E or n, the expression n + n × n can have + at the root or × at the root. Adding precedence levels E → E + T or T, T → T × F or F, F → n gives multiplication tighter binding. Two orders of expanding unrelated variables in one tree do not by themselves demonstrate ambiguity.

Chomsky normal form uses binary variable productions A → BC and terminal productions A → a, with an optional isolated start rule for ε. To convert a grammar, isolate a fresh start, eliminate nullable and unit productions while preserving their effects, give terminals in long rules their own variables, then split long right-hand sides. This preserves membership. Parse trees can change."""),
('A parser with a stack','A pushdown automaton can keep an unbounded sequence of symbols and inspect its top.',"""For a single bracket type, push on an open. Pop on a close, rejecting if there is nothing to pop. Accept exactly when all input has been consumed and only the bottom marker remains. For (()) the depths after each character are 1, 2, 1, 0. For ()) the third character tries to pop the bottom marker. With several bracket types, keep the actual symbols to check matching types as well as depth.

A nondeterministic PDA can recognise the language of a CFG by storing its pending sentential form on the stack. If the top is a variable, choose a production and push its replacement with the leftmost symbol on top. If the top is terminal, match the next input character and pop. An accepting branch corresponds to a complete leftmost derivation."""),
('Fill a table of possible roots','CYK membership stores the variables that can generate each substring of a word.',"""For a grammar in Chomsky normal form, put A in a length-one cell whenever A → a produces the cell’s symbol. For a longer interval, try every split. Put A in the cell if A → BC and B and C appear in the left and right cells of that split. Accept if the full-length cell contains the start symbol. Treat the empty input separately.

For S → AB, A → a, B → b, the cells for a and b contain A and B. The split between them inserts S into the cell for ab. For ba the child order is reversed, so the rule cannot fire. There are quadratic many intervals and linearly many splits per interval, giving cubic time for a fixed grammar. Backpointers recover trees.""")],
"""Why does S → (S)S have two occurrences of S?|One generates the interior and the other generates the suffix after the matching close.
What is a terminal yield?|The word obtained by reading terminal leaves from left to right.
What establishes ambiguity?|Two different parse trees for one terminal word.
Which CNF rule handles a single symbol?|A variable producing that terminal directly.
Why can a PDA check two bracket types?|It stores opening types in order and checks the latest one against each close.
When may the bracket PDA accept?|When the input ends, no mismatch occurred and the stack has returned to its bottom marker.
What does a CYK cell contain?|Variables deriving exactly that span.
What evidence puts A in a longer-span cell?|A production A → BC and a split whose left and right cells contain B and C.""",
"""Trace (()) and ())( . Where do they first disagree?|Both start at depths 1 then 0 or 2 depending on the second symbol. In (()) the second open raises depth to 2; in ())( the second symbol closes the first open, and the third close underflows.
Give the unique first-return split of (()())().|The first return is after the sixth character. Inside the first pair is ()(), and the remainder is ().
How many binary production nodes occur in a CNF parse of a nonempty length-n word?|There are n terminal-producing leaves in the variable tree. A full binary tree with n leaves has n−1 binary internal nodes.
Give a bracket word with equal counts that a stack rejects.|The word )( begins with a close when there is no opening bracket to match it. Equality of total counts only constrains the final balance.
Why does CYK never introduce an impossible variable?|Induct on interval length. Length-one entries have direct terminal productions. A longer entry joins two genuine child derivations through a valid production.
Compare the stack test with first-return parsing on all bracket words of length at most ten.|The simulator uses an independent recursive splitting specification and compares both predicates on 2,047 words. It also reports 42 valid words at length ten.
Why does replacing every bracket by its depth change lose information for several types?|The word ([)] never has negative depth and ends at zero. Its first close mismatches the last open, proving that type information matters.
Use a product of a PDA and a DFA to recognise balanced words ending in ().|Update the DFA state on every consumed character and keep the PDA stack unchanged by the DFA. Accept only if both components accept at the end.""",
'<Ref to="computing/theory/automata-and-regular-languages">Finite automata</Ref> provide finite control for a PDA. <Ref to="computing/pl/parsing">Parsing</Ref> uses grammar structure to construct a syntax tree.','Sections 2.1–2.2 and problem 2.20',
'''"""Check the stack invariant against the balanced grammar. Run: python3 context_free_grammars.py"""
from functools import lru_cache
from itertools import product

@lru_cache(None)
def generated(word):
    if not word:
        return True
    if word[0] != "(":
        return False
    return any(word[j] == ")" and generated(word[1:j]) and generated(word[j+1:])
               for j in range(1, len(word)))

def stack_accepts(word):
    depth = 0
    for ch in word:
        depth += 1 if ch == "(" else -1
        if depth < 0:
            return False
    return depth == 0

for length in range(11):
    accepted = 0
    for chars in product("()", repeat=length):
        word = "".join(chars)
        assert generated(word) == stack_accepts(word)
        accepted += stack_accepts(word)
    print(length, accepted)
''',['The simulator exhaustively compares a stack with recursive derivations through length ten.','Step through a word while predicting the next stack depth.','Change the input. Does rejection occur at a symbol or at the end?'])

