paired = [("red", "square"), ("blue", "circle")]
swapped = [("red", "circle"), ("blue", "square")]
colour_rule = {"red": "square", "blue": "circle"}
for name, cards in (("paired", paired), ("swapped", swapped)):
    for rule in ("colour", "shape"):
        answers = [colour_rule[colour] if rule == "colour" else shape
                   for colour, shape in cards]
        correct = sum(ans == shape for ans, (_,shape) in zip(answers,cards))
        print(f"{name:7} {rule:6} accuracy={correct/len(cards):.1f}")

# paired  colour accuracy=1.0
# paired  shape  accuracy=1.0
# swapped colour accuracy=0.0
# swapped shape  accuracy=1.0
