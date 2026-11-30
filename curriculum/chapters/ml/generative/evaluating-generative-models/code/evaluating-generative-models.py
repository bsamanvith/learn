from math import sqrt

real = {-1: 0.5, 1: 0.5}
def moments(p):
    mean = sum(x*w for x, w in p.items())
    return mean, sqrt(sum(w*(x-mean)**2 for x, w in p.items()))

for name, model in (("matched", real), ("moment tie", {-2: .125, 0: .75, 2: .125}),
                    ("one mode", {1: 1.0})):
    mean, sd = moments(model)
    distance = mean**2 + (sd-1)**2
    precision = sum(w for x,w in model.items() if x in real)
    recall = sum(w for x,w in real.items() if x in model)
    print(f"{name:10} moment distance={distance:.2f} precision={precision:.2f} recall={recall:.2f}")

# matched    moment distance=0.00 precision=1.00 recall=1.00
# moment tie moment distance=0.00 precision=0.00 recall=0.00
# one mode   moment distance=2.00 precision=1.00 recall=0.50
