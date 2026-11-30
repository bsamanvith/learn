"""Check the Fenchel gap for f(x)=x²/2+|x| by maximising over a dense grid."""
def f(x):
    return x*x/2+abs(x)

for y in (-2,-0.5,0,1,1.75,3):
    best=max((j/1000 for j in range(-4000,4001)),key=lambda x:x*y-f(x))
    value=best*y-f(best)
    print(f"slope {y:g}: contact {best:g}, conjugate {value:g}, gap at x=1: {f(1)+value-y:g}")
