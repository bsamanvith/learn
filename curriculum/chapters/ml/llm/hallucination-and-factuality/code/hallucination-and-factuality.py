cases = [(0.96, True), (0.91, False), (0.84, True),
         (0.72, True), (0.58, False), (0.40, False)]
for threshold in (0.0, 0.6, 0.85, 0.95, 1.0):
    accepted = [ok for score, ok in cases if score >= threshold]
    risk = f"{1-sum(accepted)/len(accepted):.2f}" if accepted else "undefined"
    print(f"threshold={threshold:.2f} coverage={len(accepted)/len(cases):.2f} risk={risk}")

# threshold=0.00 coverage=1.00 risk=0.50
# threshold=0.60 coverage=0.67 risk=0.25
# threshold=0.85 coverage=0.33 risk=0.50
# threshold=0.95 coverage=0.17 risk=0.00
# threshold=1.00 coverage=0.00 risk=undefined
