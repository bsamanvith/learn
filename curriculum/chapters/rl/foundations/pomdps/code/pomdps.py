q, cost = 0.8, 0.1
for prior in (0.1, 0.3, 0.5, 0.6, 0.95):
    red_report = (prior * q, (1 - prior) * (1 - q))
    blue_report = (prior * (1 - q), (1 - prior) * q)
    immediate = max(prior, 1 - prior)
    peek = max(red_report) + max(blue_report) - cost
    optimum = max(immediate, peek)
    assert abs(optimum - max(prior, 1 - prior, q - cost)) < 1e-12
    print(f"prior={prior:.2f} guess={immediate:.2f} peek={peek:.2f} best={optimum:.2f}")

# prior=0.10 guess=0.90 peek=0.80 best=0.90
# prior=0.30 guess=0.70 peek=0.70 best=0.70
# prior=0.50 guess=0.50 peek=0.70 best=0.70
# prior=0.60 guess=0.60 peek=0.70 best=0.70
# prior=0.95 guess=0.95 peek=0.85 best=0.95
