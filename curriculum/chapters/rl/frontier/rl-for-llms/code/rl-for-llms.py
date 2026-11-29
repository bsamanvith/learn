import numpy as np

rng = np.random.default_rng(0)

# A toy "reasoning model". There are 200 problems. For each problem the policy picks one of
# 6 solution strategies (think: a whole chain of thought, collapsed into one choice), and a
# strategy solves a problem with a fixed probability. The reward is verifiable: 1 if solved.
# The policy has one logit per (problem-feature, strategy); problems come in 4 types, and a
# strategy's skill depends on the type. Strategy 0 is decent everywhere; strategy 5 is the
# only one that can solve type-3 problems, and the base model rarely uses it. On top of that,
# each strategy fails outright on a random 30% of problems, so some problems need a rare one.
P, S, T = 200, 6, 4
ptype = rng.integers(T, size=P)
skill = np.array([[0.55, 0.50, 0.60, 0.00],      # rows: strategy, columns: problem type
                  [0.70, 0.05, 0.05, 0.00],
                  [0.05, 0.75, 0.05, 0.00],
                  [0.05, 0.05, 0.80, 0.00],
                  [0.20, 0.20, 0.20, 0.00],
                  [0.10, 0.10, 0.10, 0.60]])
succ = skill[:, ptype].T * rng.uniform(0.8, 1.0, (P, S))     # (P, S) success probability
succ[rng.random((P, S)) < 0.3] = 0.0                            # each strategy is hopeless on ~30% of problems
theta_ref = np.tile(np.array([1.0, 0.0, 0.0, 0.0, 0.5, -1.5]), (T, 1))   # base model: one logit row per type

def policy(theta):
    z = theta[ptype]; z = z - z.max(1, keepdims=True); p = np.exp(z); return p / p.sum(1, keepdims=True)

pref = policy(theta_ref)                                        # the base model's probabilities

def evaluate(theta, ks=(1, 8, 64)):
    q = (policy(theta) * succ).sum(1)                           # P(a single sample solves problem i)
    return {k: np.mean(1 - (1 - q) ** k) for k in ks}

print("base model:  " + ", ".join(f"pass@{k} {v:.3f}" for k, v in evaluate(theta_ref).items()))

# Policy-gradient training: for each step, a batch of 32 problems, a group of G = 8 samples each.
# Advantages: (a) raw reward (REINFORCE, no baseline), (b) leave-one-out mean (RLOO),
# (c) GRPO: (r - mean) / (std + eps). Optional KL penalty to the base model, added to the loss
# (as GRPO does) rather than to the reward; here its gradient can be computed exactly.
def train(adv_kind, beta=0.0, steps=300, lr=0.5, G=8, seed=1):
    r = np.random.default_rng(seed); theta = theta_ref.copy(); zero_groups = 0
    for step in range(steps):
        probs = policy(theta); batch = r.choice(P, 32, replace=False); grad = np.zeros_like(theta)
        for i in batch:
            a = r.choice(S, G, p=probs[i]); rew = (r.random(G) < succ[i, a]).astype(float)
            if adv_kind == "reinforce": adv = rew
            elif adv_kind == "rloo": adv = rew - (rew.sum() - rew) / (G - 1)
            else: adv = (rew - rew.mean()) / (rew.std() + 1e-6)
            if rew.std() == 0: zero_groups += 1
            g = np.zeros(S)
            for aj, Aj in zip(a, adv): g += Aj * (np.eye(S)[aj] - probs[i])   # grad of log softmax
            if beta:                                            # minus beta * grad KL(pi || pi_ref), in the logits
                lp = np.log(probs[i] / pref[i]); g -= beta * probs[i] * (lp - probs[i] @ lp) * G
            grad[ptype[i]] += g / G
        theta += lr * grad / len(batch) * T
    return theta, zero_groups / (steps * 32)

for kind in ["reinforce", "rloo", "grpo"]:
    th, zf = train(kind)
    print(f"{kind:9s}: " + ", ".join(f"pass@{k} {v:.3f}" for k, v in evaluate(th).items())
          + f"; groups with all-equal rewards (no signal for RLOO/GRPO) {zf:.2f}")
for beta in [0.05, 0.2, 0.5]:
    th, _ = train("grpo", beta=beta)
    pk = policy(th); kl = np.mean(np.sum(pk * np.log(pk / policy(theta_ref)), 1))
    print(f"grpo, KL beta = {beta}: " + ", ".join(f"pass@{k} {v:.3f}" for k, v in evaluate(th).items()) + f"; KL to base {kl:.2f} nats")
p_base, p_grpo = policy(theta_ref), policy(train("grpo")[0])
print("probability of strategy 5 on type-3 problems: base %.3f, after GRPO %.3f" % (p_base[ptype == 3, 5].mean(), p_grpo[ptype == 3, 5].mean()))
H = lambda p: -(p * np.log(p + 1e-12)).sum(1).mean()
print(f"policy entropy (nats): base {H(p_base):.3f}, after GRPO {H(p_grpo):.3f}")

# The k3 KL estimator: unbiased for KL(pi || pi_ref) and never negative, unlike -log(pi_ref/pi).
p, q = policy(train("grpo", steps=10)[0])[0], p_base[0]         # a policy 10 steps into training, one problem
x = rng.choice(S, 100000, p=p); lr_ = np.log(q[x] / p[x]); k1, k3 = -lr_, np.exp(lr_) - lr_ - 1
print(f"KL(pi || pi_ref) exact {np.sum(p * np.log(p / q)):.4f}; k1 mean {k1.mean():.4f}, sd {k1.std():.3f}, "
      f"negative on {np.mean(k1 < 0):.2f} of samples; k3 mean {k3.mean():.4f}, sd {k3.std():.3f}, never negative")
