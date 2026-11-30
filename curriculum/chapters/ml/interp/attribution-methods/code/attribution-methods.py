from itertools import permutations

def model(x, y):
    return x*x*y

for n in (4, 16, 128):
    ts = [(i+0.5)/n for i in range(n)]
    ig = [sum(k*t*t for t in ts)/n for k in (8, 4)]
    print(f"steps={n:3d} IG=({ig[0]:.4f},{ig[1]:.4f}) residual={4-sum(ig):.5f}")
shap = [0.0, 0.0]
for order in permutations((0, 1)):
    point = [0, 0]
    for i in order:
        before = model(*point)
        point[i] = (2, 1)[i]
        shap[i] += (model(*point)-before)/2
print("Shapley", shap)

# steps=  4 IG=(2.6250,1.3125) residual=0.06250
# steps= 16 IG=(2.6641,1.3320) residual=0.00391
# steps=128 IG=(2.6666,1.3333) residual=0.00006
# Shapley [2.0, 2.0]
