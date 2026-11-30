# Finite automata and regular languages

How can a machine guess the last two letters before it sees the end? A finite set of active states remembers every guess that can still succeed.

## Remember only a future-relevant fact

A DFA has a finite state set, an alphabet, a total transition function, an initial state and a set of accepting states. Extend its transition to words by starting in the initial state and applying one transition per symbol. Test acceptance after the last symbol. An NFA accepts if at least one complete path ends in an accepting state.

For binary words ending in 01, state 0 loops on both symbols. On 0 it may also enter state 1. From state 1 a 1 leads to accepting state 2, whose paths end unless the input also ends. The loop lets the machine guess where the final pair begins. On 101 the successive active sets are {0}, {0,1}, {0,2}. Only the last set decides acceptance.

## Simulate every path in one state

For each symbol, take the union of all destinations of the currently active states. When silent transitions are present, first close the initial set under them and close every transition result. Induct on the length of the word. For the empty word the initial closure gives exactly the reachable states. Appending one symbol extends every reachable path by that symbol and any silent moves, exactly the stated union and closure.

A subset is accepting if it intersects the NFA’s accepting set. An NFA with $n$ states yields at most $2^n$ subsets including the empty dead set. In the suffix-01 example just three subsets are reachable. Reachability exploration can avoid allocating the others.

## Describe a language with algebra

A literal denotes a singleton language. Union chooses either language, concatenation joins one word from each, and star takes any finite number of repetitions including zero. The expression (0|1)*01 says exactly what the example NFA recognises. Parentheses define the scope of the star.

For the forward construction, give each subexpression entry and exit states. Union branches silently to either entry, concatenation joins one exit to the next entry, and star adds paths for zero or more repeats. Conversely, in state elimination, replace paths passing through a removed state by a labelled edge that enters it, repeats its self-loop zero or more times, and exits it. Each elimination preserves the words labelling complete paths.

## Force a repeated state

In a DFA with $p$ states, the first $p$ input symbols visit $p+1$ states counting the start. Some state repeats. Decompose the word as $xyz$ where $y$ is the nonempty loop and the prefix $xy$ has length at most $p$. Every $xy^iz$ for integer $i$ at least zero ends in the same accepting state.

To refute regularity of equal blocks of zeros followed by ones, choose $0^p1^p$. For every legal split, $y$ consists entirely of zeros. Removing it changes only the zero count. The result is outside the language. The opponent chooses the split, so reasoning about one convenient split alone would be insufficient.

## Try it by hand

Which active set follows 010?

<details><summary>Check your reasoning</summary><p>The first two symbols reach {0,2}. The last 0 restarts the guess and yields {0,1}, so reject.</p></details>

## Simulation

The simulation checks every binary word of length at most eight against a direct suffix test.

## Connections

A language is a set of words, and transitions are functions or relations as in <Ref to="math/proof/sets-and-functions">sets and functions</Ref>.
