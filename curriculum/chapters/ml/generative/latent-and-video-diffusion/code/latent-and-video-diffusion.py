positions = [0, 1, 2, 3]
for factor in (1, 2, 4):
    codes = [x // factor for x in positions]
    decoded = [cell * factor + (factor - 1) / 2 for cell in codes]
    error = sum(abs(x-y) for x, y in zip(positions, decoded)) / len(positions)
    steps = [b-a for a, b in zip(decoded, decoded[1:])]
    tokens = len(positions) * (8 // factor)**2
    print(f"factor={factor} tokens={tokens} error={error:.2f} motion={steps}")

# factor=1 tokens=256 error=0.00 motion=[1.0, 1.0, 1.0]
# factor=2 tokens=64 error=0.50 motion=[0.0, 2.0, 0.0]
# factor=4 tokens=16 error=1.00 motion=[0.0, 0.0, 0.0]
