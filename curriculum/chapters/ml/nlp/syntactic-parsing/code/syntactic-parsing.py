# Count bracketings under S -> S S | word.
def chart_count(words):
    chart = {(i, i + 1): 1 for i in range(len(words))}
    for width in range(2, len(words) + 1):
        for left in range(len(words) - width + 1):
            right = left + width
            chart[left, right] = sum(chart[left, k] * chart[k, right]
                                     for k in range(left + 1, right))
    return chart[0, len(words)]

for length in range(1, 7):
    print(length, chart_count(["word"] * length))

# 1 1
# 2 1
# 3 2
# 4 5
# 5 14
# 6 42
