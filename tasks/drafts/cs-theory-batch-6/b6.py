from chapter import lesson
actions=[('back','Back'),('step','Step'),('example','Change input'),('reset','Restart')]
def theory(slug,scene,widget,hook,sections,checkrows,practice,edges,reading,sim,tips):
    checks=[tuple(row.rsplit('|',1)) for row in checkrows.strip().splitlines()]
    exercises=[tuple(row.rsplit('|',1)) for row in practice.strip().splitlines()]
    lesson(slug,scene,widget,hook,actions,[],sections,checks,exercises,edges,[('sipser',reading,'Work through the formal definitions and proofs alongside the examples.')],sim,tips[0],tips[1:])

theory('automata-and-regular-languages','cs-nfa-trace','Which guesses are still alive?',
'How can a machine guess the last two letters before it sees the end? A finite set of active states remembers every guess that can still succeed.',
[('Remember only a future-relevant fact','A deterministic finite automaton picks one next state for each state and input symbol. An NFA can retain several possibilities.',"""A DFA has a finite state set, an alphabet, a total transition function, an initial state and a set of accepting states. Extend its transition to words by starting in the initial state and applying one transition per symbol. Test acceptance after the last symbol. An NFA accepts if at least one complete path ends in an accepting state.

For binary words ending in 01, state 0 loops on both symbols. On 0 it may also enter state 1. From state 1 a 1 leads to accepting state 2, whose paths end unless the input also ends. The loop lets the machine guess where the final pair begins. On 101 the successive active sets are {0}, {0,1}, {0,2}. Only the last set decides acceptance."""),
('Simulate every path in one state','The subset construction makes each reachable set of NFA states one DFA state.',"""For each symbol, take the union of all destinations of the currently active states. When silent transitions are present, first close the initial set under them and close every transition result. Induct on the length of the word. For the empty word the initial closure gives exactly the reachable states. Appending one symbol extends every reachable path by that symbol and any silent moves, exactly the stated union and closure.

A subset is accepting if it intersects the NFA’s accepting set. An NFA with $n$ states yields at most $2^n$ subsets including the empty dead set. In the suffix-01 example just three subsets are reachable. Reachability exploration can avoid allocating the others."""),
('Describe a language with algebra','Formal regular expressions use union, concatenation and Kleene star and describe exactly the regular languages.',"""A literal denotes a singleton language. Union chooses either language, concatenation joins one word from each, and star takes any finite number of repetitions including zero. The expression (0|1)*01 says exactly what the example NFA recognises. Parentheses define the scope of the star.

For the forward construction, give each subexpression entry and exit states. Union branches silently to either entry, concatenation joins one exit to the next entry, and star adds paths for zero or more repeats. Conversely, in state elimination, replace paths passing through a removed state by a labelled edge that enters it, repeats its self-loop zero or more times, and exits it. Each elimination preserves the words labelling complete paths."""),
('Force a repeated state','An accepting run with a sufficiently long prefix repeats a state and its intervening loop can be pumped.',"""In a DFA with $p$ states, the first $p$ input symbols visit $p+1$ states counting the start. Some state repeats. Decompose the word as $xyz$ where $y$ is the nonempty loop and the prefix $xy$ has length at most $p$. Every $xy^iz$ for integer $i$ at least zero ends in the same accepting state.

To refute regularity of equal blocks of zeros followed by ones, choose $0^p1^p$. For every legal split, $y$ consists entirely of zeros. Removing it changes only the zero count. The result is outside the language. The opponent chooses the split, so reasoning about one convenient split alone would be insufficient.""")],
"""Which paths make an NFA accept?|At least one must consume the whole word and end accepting.
Does visiting state 2 once guarantee acceptance for suffix 01?|No. On a longer input the accepting guess can die.
How is the next active set computed?|Union the destinations on the next symbol, then take the silent closure if needed.
What subset plays the role of a dead state?|The empty set.
What word is in every starred language?|The empty word, from zero repetitions.
Which part of (0|1)*01 fixes the ending?|The final concatenated literals 0 and 1.
Why must the pumpable factor be nonempty?|It is the segment between two different positions at which the run occupies the same state.
Who chooses the split in a nonregularity proof?|The argument must defeat every split allowed by the lemma.""",
"""Trace 101 in the suffix-01 machine.|Start at {0}. Reading 1 leaves {0}, reading 0 gives {0,1}, and reading 1 gives {0,2}. Accept.
Which active set follows 010?|The first two symbols reach {0,2}. The last 0 restarts the guess and yields {0,1}, so reject.
List the transitions of subset {0,1}.|On 0, state 0 starts another guess and the old guess dies: {0,1}. On 1 the old guess finishes: {0,2}.
Construct a DFA for words with an even number of ones.|Use even and odd states. Start and accept in even. A 1 toggles the state and a 0 leaves it unchanged.
Show that a complete DFA recognises the complement after its final states are flipped.|Every word has one complete run, so flipping that final state’s acceptance reverses the result for every input.
Check the NFA against endswith for all binary words up to length eight.|The simulation extends one set per character and tests the final membership of state 2. It compares all 511 inputs, including the empty word.
Why does complementing the final states of an NFA directly fail?|A word can have both an accepting path and a rejecting path. Flipping states can leave it accepted. Determinise and complete the DFA first.
Prove that no finite automaton recognises arbitrarily balanced parentheses.|Intersect with the regular language of opens followed by closes, using a product DFA. The resulting equal-block language contradicts the pumping argument.""",
'A language is a set of words, and transitions are functions or relations as in <Ref to="math/proof/sets-and-functions">sets and functions</Ref>.','Chapter 1, regular languages',
'''"""Compare the active-set simulation with a direct predicate. Run: python3 automata_and_regular_languages.py"""
from itertools import product

def trace(word):
    active = {0}
    yield active
    for bit in word:
        destinations = {0}
        if bit == "0":
            destinations.add(1)
        if bit == "1" and 1 in active:
            destinations.add(2)
        active = destinations
        yield active

count = 0
for length in range(9):
    for letters in product("01", repeat=length):
        word = "".join(letters)
        assert (2 in list(trace(word))[-1]) == word.endswith("01")
        count += 1
print("Inputs checked:", count)
print("101:", list(trace("101")))
''',['The simulation checks every binary word of length at most eight against a direct suffix test.','Step through 101. Predict which guess survives each new character.','Change the input and find a final set containing state 1. Does that suffice for acceptance?'])

