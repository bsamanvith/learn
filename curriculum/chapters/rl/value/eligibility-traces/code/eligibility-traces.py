gamma = 0.9
rewards = [0, 0, 1]
for lam in (0, 0.25, 0.5, 0.75, 1):
    targets = [sum(gamma**j * rewards[j] for j in range(n))
               for n in range(1,len(rewards)+1)]
    weights = [(1-lam)*lam**i for i in range(2)] + [lam**2]
    forward = sum(w*g for w,g in zip(weights,targets))
    advantages = []
    tail = 0
    for reward in reversed(rewards):
        tail = reward + gamma*lam*tail
        advantages.append(tail)
    assert abs(forward-advantages[-1]) < 1e-12
    print(f"lambda={lam:.2f}  forward={forward:.4f}  "
          f"backward={[round(a,4) for a in reversed(advantages)]}")

# lambda=0.00  forward=0.0000  backward=[0.0, 0.0, 1.0]
# lambda=0.25  forward=0.0506  backward=[0.0506, 0.225, 1.0]
# lambda=0.50  forward=0.2025  backward=[0.2025, 0.45, 1.0]
# lambda=0.75  forward=0.4556  backward=[0.4556, 0.675, 1.0]
# lambda=1.00  forward=0.8100  backward=[0.81, 0.9, 1.0]
