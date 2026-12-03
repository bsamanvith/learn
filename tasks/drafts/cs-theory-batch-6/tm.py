from b6 import theory
theory('computability','cs-tape-trace','Run a unary successor machine',
'What can you learn from watching a program run? A halting run provides a finite trace, while an unfinished trace leaves its future open.',
[('A finite rule for an unbounded tape','A Turing configuration records a control state, tape contents and head position.',"""Encode a natural number by a consecutive row of ones. Start on the leftmost cell, with blank tape elsewhere. In state seek, reading a one leaves it in place and moves right. Reading a blank writes a one and halts. On input 11 the head reads the first one, the second one and then the blank. The result is 111 after three transitions. The empty input represents zero, so the machine writes one on its first transition.

The invariant is that the cells passed by the head are unchanged ones. The number of remaining input marks decreases at each move. This proves termination on every valid input. A trace proves what happened to one input. An invariant and decreasing measure can cover infinitely many."""),
('What an effective method means','The Church–Turing thesis identifies effective mechanical computation with Turing computability.',"""The thesis connects an informal idea of algorithm with a formal model. Equivalence of two formally defined models is a theorem. For example a single tape can encode multiple tapes in tracks separated by delimiters, marking each simulated head. Scanning and rewriting the encoding simulates a step. A slower simulation can preserve computability.

For a language, a decider halts on every input with the correct yes or no answer. A recogniser must accept every member eventually. On a nonmember it may reject or run forever. A resource bound on a particular simulation defines a different finite question."""),
('Turn a claimed prediction against itself','No total algorithm decides whether every encoded machine halts on its supplied input.',"""Suppose H correctly answers the halting question on every machine-input pair. Build a mathematical machine D that runs H on the pair (x,x), then loops if H predicts halting and halts if H predicts looping. D has a finite description d. On input d both possible predictions contradict the definition of D. Thus the assumption of such an H fails.

Halting is nevertheless recognisable: simulate and accept if a halt occurs. If both a language and its complement have recognisers, alternate one step of each on the input. Exactly one eventually accepts and its identity gives the decision. Consequently the complement of the halting language cannot also be recognisable."""),
('Transfer a decision procedure','A computable mapping reduction preserves membership. Rice’s theorem covers every nontrivial semantic property of a recognised language.',"""To show B undecidable using a known undecidable A, construct a total computable map f such that x belongs to A exactly when f(x) belongs to B. A hypothetical decider for B composed with f would decide A.

For example, from (M,w) construct a recogniser that first simulates M on w and, if it halts, accepts its own input. Its language is all strings if M halts and empty otherwise. Testing whether the recognised language is nonempty would decide halting. Rice’s theorem generalises this construction: any property shared by equivalent recognisers and possessed by some but not all recognisable languages is undecidable on arbitrary descriptions. A bound on the number of states in the description can be read syntactically, so this theorem does not apply to that question.""")],
"""What distinguishes two configurations with identical tape contents?|The head location or control state can differ, changing the next transition.
How many transitions increment unary 11?|Three: pass two marks, then write at the blank.
Which output guarantee distinguishes a decider?|It halts on every input and returns the correct membership result.
Why is Church–Turing called a thesis?|One side of the identification is the informal concept of an effective method.
Which description is fed to D in the diagonal proof?|D’s own finite description.
How can a recogniser establish that a machine halts?|Simulate until its finite halting step is reached.
Which way must an undecidability reduction run?|From the known undecidable problem to the target.
Does Rice’s theorem apply to the number of written transition rules?|No. Different descriptions of the same language can have different rule counts.""",
"""Predict the output on unary 11 and on the empty tape.|The head appends a single mark, giving 111 after three steps or 1 after one step.
After observing a run for 100 steps without a halt, what is established?|The run did not halt within those 100 transitions. The unary successor on 100 marks halts on step 101.
How can bounded halting be decided?|Simulate at most the supplied number of steps and inspect whether a halting configuration appeared, including the initial one.
Give a machine property for which a finite explicit trace is a yes witness.|Halting on a fixed word has a finite trace from the initial configuration to a halting one. Each neighbouring pair can be checked locally.
Prove decidability when both a language and its complement are recognisable.|Interleave one step of each recogniser. One must accept because every input belongs to exactly one of the two languages. Return the answer for that language.
Use the simulator to test the proposed step bound n+1 on unary n.|Its state and head evolve one transition at a time. It asserts the final tape and step count for each n from 0 through 100.
Reduce halting to whether a recogniser accepts a fixed word such as tea.|Have the new machine reject all other inputs. On tea simulate the given machine on the given input and accept if it halts. Creating this finite description always terminates.
Can a failed proof of termination show a particular machine diverges?|No. A proof attempt may be inconclusive. A repeating complete configuration in a deterministic nonhalting run, however, certifies a repeating future.""",
'Compare the tape with the stack in <Ref to="computing/theory/context-free-grammars">pushdown automata</Ref>. The diagonal argument uses the self-indexing idea from <Ref to="math/proof/countability">countability</Ref>.','Chapters 3–5, machine models, undecidability and reductions',
'''"""Trace a terminating unary machine without predicting arbitrary programs. Run: python3 computability.py"""
def successor(n):
    tape = ["1"] * n + ["_"]
    head = 0
    steps = 0
    while True:
        steps += 1
        if tape[head] == "_":
            tape[head] = "1"
            return "".join(tape), steps
        head += 1

for n in range(101):
    word, steps = successor(n)
    assert word == "1" * (n + 1) and steps == n + 1
print("Input 11:", successor(2))
print("Input of length 100 halts on step", successor(100)[1])
''',['The simulation checks the output and stopping time on 101 unary inputs.','Follow the head on two marks. At which step does the tape first change?','Change to the empty word. Predict the very first write.'])

