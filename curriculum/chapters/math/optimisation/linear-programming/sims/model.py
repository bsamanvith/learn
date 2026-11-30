"""Enumerate intersections in a two-product resource planning LP."""
from itertools import combinations

# x>=0, y>=0, x<=2, y<=3, x+y<=4
rows=[(-1,0,0),(0,-1,0),(1,0,2),(0,1,3),(1,1,4)]
vertices=set()
for (a,b,c),(d,e,f) in combinations(rows,2):
    det=a*e-b*d
    if det:
        x,y=(c*e-b*f)/det,(a*f-c*d)/det
        if all(u*x+v*y<=w+1e-9 for u,v,w in rows):
            vertices.add((x,y))
print("feasible vertices:",sorted(vertices))
for price in (0.5,1,2,3):
    value=max(price*x+y for x,y in vertices)
    print(price,value,sorted((x,y) for x,y in vertices if price*x+y==value))
