from statistics import mean

formal = [(1, 1), (1, 1)]
for name, informal in (("confounded", [(0, -1), (0, -1)]),
                       ("matched", [(0, 1), (0, 1)])):
    direction = [mean(x[j] for x in formal)-mean(x[j] for x in informal)
                 for j in range(2)]
    for alpha in (0.5, 1.0):
        style, colour = [alpha*d for d in direction]
        print(f"{name:10} strength={alpha:.1f} style shift={style:.1f} colour shift={colour:.1f}")

# confounded strength=0.5 style shift=0.5 colour shift=1.0
# confounded strength=1.0 style shift=1.0 colour shift=2.0
# matched    strength=0.5 style shift=0.5 colour shift=0.0
# matched    strength=1.0 style shift=1.0 colour shift=0.0
