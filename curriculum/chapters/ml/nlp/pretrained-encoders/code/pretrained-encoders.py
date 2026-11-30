from math import exp, log

def contrastive(scores, positive):
    peak = max(scores)
    log_partition = peak + log(sum(exp(x - peak) for x in scores))
    return log_partition - scores[positive]

for score in (-4, 0, 4):
    loss = contrastive([score, 0, 0, 0], 0)
    print(f"positive {score:+d}: probability {exp(-loss):.3f}, loss {loss:.3f}")

# positive -4: probability 0.006, loss 5.105
# positive +0: probability 0.250, loss 1.386
# positive +4: probability 0.948, loss 0.053
