# Tries, suffix arrays and string structures

Where does ana occur in banana? Sorting suffix positions puts all the answers next to each other.

## A dictionary with shared paths

Insert car, cart and cat. From the root follow c then a. Branch to r or t. Mark the r node as a word and give it a t child for cart. Looking up ca reaches a node but finds no end marker. Autocomplete can start here and enumerate its terminal descendants.

With constant-time child lookup, consuming a query of length $m$ takes $O(m)$ time. Enumeration also costs time to visit descendants and output their spellings. A dense child array buys constant indexing at potentially high cost per node. A sparse map stores only present edges.

## Index a book once

Append a unique smallest end marker to banana. Sorting its seven suffixes yields positions 6, 5, 3, 1, 0, 4, 2 (zero based). Positions 3 and 1 start with ana. They occupy the half-open row interval [2,4). Position order in the source differs from row order.

To find the interval, compare the prefix of each inspected suffix, truncated to the pattern length, against the pattern. One binary search finds the first prefix at least the pattern, another the first strictly greater. The interval contains exactly the equal prefixes because truncation preserves sorted order. A direct comparison reads at most $m$ characters, hence $O(m\log n)$ search time plus time for the reported hits. Store indices rather than copies of all suffix strings in the finished index.

## Compress paths or merge states

In a suffix trie, insert every suffix of the terminated text. Any substring is now a prefix of a suffix. A suffix tree contracts each chain of single-child internal nodes into an edge labelled by an interval of the original text. There are linearly many leaves, and each branching node has at least two children, so there are linearly many edges. The sentinel makes every suffix end at a leaf. With constant-time edge lookup, traversing $m$ characters and listing $z$ leaves costs $O(m+z)$.

In banana, an and ban both end at position 2 in the prefix ban, but in the complete word an also ends at 4. Equivalence depends on the indexed text. For a complete example, nan and anan both end only at 4 in banana and have the same right continuations. A suffix automaton merges substrings by end-position equivalence and represents all substrings by paths from its start state. Online linear-time constructions for a fixed alphabet require suffix links. Simply inserting all suffixes costs quadratic character work.

## Read repeats from neighbouring rows

For banana with the marker, the shared prefix lengths with preceding rows are 0, 0, 1, 3, 0, 0, 2. The maximum 3 names ana, which repeats with overlap. Any prefix shared by two suffixes is shared by all rows between them, so some adjacent pair witnesses a repeat of at least the same length.

Index choice depends on the question. A spelling dictionary can use a trie for longest stored prefix. A fixed corpus with many substring queries can amortise construction of a suffix array. Tokenisers based on greedy vocabulary matching can use a trie. A merge-ranked BPE encoder additionally needs its merge ordering.

## Try it by hand

For a trie holding car, cart and cat, how many nodes including the root?

<details><summary>Check your reasoning</summary><p>Six nodes. Count one per distinct prefix, including the empty prefix at the root: root, c, ca, car, cart and cat.</p></details>

## Simulation

The simulation prints the index and neighbouring prefix lengths. Its small example sorts copied suffixes for clarity. The search reads only the prefix it needs at each inspected row.

## Connections

The parent-child representation builds on <Ref to="computing/data-structures/trees-and-search-trees">trees and search trees</Ref>. Vocabulary matching links to the tokenisation choices in <Ref to="ml/llm/language-modelling">language modelling</Ref>.
