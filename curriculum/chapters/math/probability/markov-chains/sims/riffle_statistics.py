"""MK.15: simulate Gilbert-Shannon-Reeds riffle shuffles and track two statistics (about a minute).

Run: python3 curriculum/chapters/math/probability/markov-chains/sims/riffle_statistics.py
"""
import numpy as np
rng=np.random.default_rng(0); n=52; R=40000
def shuffle(d):
    c=rng.binomial(n,0.5); L,Rr=list(d[:c]),list(d[c:]); out=[]
    while L or Rr:
        if rng.random()< len(L)/(len(L)+len(Rr)): out.append(L.pop(0))
        else: out.append(Rr.pop(0))
    return out
def rising(p):
    pos=np.empty(n,int); pos[p]=np.arange(n)
    return 1+sum(pos[i+1]<pos[i] for i in range(n-1))
decks=[list(range(n)) for _ in range(R)]
uni=[rising(rng.permutation(n)) for _ in range(R)]
for k in range(1,11):
    decks=[shuffle(d) for d in decks]
    top=np.array([d.index(0) for d in decks]); h=np.bincount(top,minlength=n)/R
    tvtop=0.5*np.abs(h-1/n).sum()
    rs=np.array([rising(np.array(d)) for d in decks])
    b=np.arange(1,n+2); h1=np.histogram(rs,b)[0]/R; h2=np.histogram(uni,b)[0]/R
    print(k, round(tvtop,3), round(0.5*np.abs(h1-h2).sum(),3))
