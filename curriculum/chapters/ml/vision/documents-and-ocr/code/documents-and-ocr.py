from itertools import groupby

def shortest(word):
    path = []
    for i, ch in enumerate(word):
        if i and word[i - 1] == ch:
            path.append("_")
        path.append(ch)
    return "".join(path)

for word in ("MAP", "BOOK", "BOOKKEEPER", "AAAA"):
    path = shortest(word)
    decoded = "".join(ch for ch, _ in groupby(path) if ch != "_")
    assert decoded == word
    print(word, path, len(path))

# MAP MAP 3
# BOOK BO_OK 5
# BOOKKEEPER BO_OK_KE_EPER 13
# AAAA A_A_A_A 7
