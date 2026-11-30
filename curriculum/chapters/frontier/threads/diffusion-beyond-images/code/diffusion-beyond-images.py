for observations in ("RRLL", "RRRL", "RRRR"):
    right = observations.count("R")
    left = len(observations)-right
    lr = 0.8**right * 0.2**left
    ll = 0.2**right * 0.8**left
    p = lr/(lr+ll)
    coherent = p**4 + (1-p)**4
    print(f"{observations}  P(right)={p:.4f}  "
          f"independent coherent={coherent:.4f}  joint coherent=1.0000")

# RRLL  P(right)=0.5000  independent coherent=0.1250  joint coherent=1.0000
# RRRL  P(right)=0.9412  independent coherent=0.7847  joint coherent=1.0000
# RRRR  P(right)=0.9961  independent coherent=0.9845  joint coherent=1.0000
