from math import exp, sqrt

def encode(a, b, weight):
    left = [float(i == a) for i in range(3)]
    right = [float(i == b) for i in range(3)]
    raw = [x+y for x,y in zip(left,right)] + [weight*x for x in left+right]
    norm = sqrt(sum(x*x for x in raw))
    return [x/norm for x in raw]

for weight in (0, 0.5, 1, 2):
    image = encode(0,1,weight)
    reversed_caption = encode(1,0,weight)
    swapped = sum(x*y for x,y in zip(image,reversed_caption))
    prob = 1/(1+exp(4*(swapped-1)))
    print(f"role weight={weight:.1f}  swapped cosine={swapped:.3f}  "
          f"correct probability={prob:.3f}")

# role weight=0.0  swapped cosine=1.000  correct probability=0.500
# role weight=0.5  swapped cosine=0.800  correct probability=0.690
# role weight=1.0  swapped cosine=0.500  correct probability=0.881
# role weight=2.0  swapped cosine=0.200  correct probability=0.961
