from collections import deque

def best_span(start, end, limit):
    candidates = deque()
    best = (float("-inf"), 0, 0)
    for j, score in enumerate(end):
        while candidates and candidates[0] <= j - limit:
            candidates.popleft()
        while candidates and start[candidates[-1]] <= start[j]:
            candidates.pop()
        candidates.append(j)
        i = candidates[0]
        if start[i] + score > best[0]:
            best = (start[i] + score, i, j)
    return best

words = "meet in old Cedar Hall".split()
for limit in range(1, 6):
    value, i, j = best_span([0, 0, 5, 3, 1], [0, 0, 0, 1, 6], limit)
    print(limit, " ".join(words[i:j + 1]), value)

# 1 Hall 7
# 2 Cedar Hall 9
# 3 old Cedar Hall 11
# 4 old Cedar Hall 11
# 5 old Cedar Hall 11
