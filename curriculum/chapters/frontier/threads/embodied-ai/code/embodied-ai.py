for count_a in (1, 2, 3):
    signs = [1]*count_a + [-1]*(4-count_a)
    demos = [(x, sign*x) for sign in signs for x in (-1,1)]
    slope = sum(x*a for x,a in demos) / sum(x*x for x,a in demos)
    common = [(x, sign*(sign*x)) for sign in signs for x in (-1,1)]
    gain = sum(x*delta for x,delta in common) / sum(x*x for x,delta in common)
    aligned_mse = sum((sign*(sign*gain)-1)**2 for sign in (1,-1)) / 2
    errors = [(sign*slope - 1)**2 for sign in (1,-1)]
    print(f"A fraction={count_a/4:.2f}  slope={slope:+.2f}  "
          f"MSE A={errors[0]:.2f}  B={errors[1]:.2f}  aligned MSE={aligned_mse:.2f}")

# A fraction=0.25  slope=-0.50  MSE A=2.25  B=0.25  aligned MSE=0.00
# A fraction=0.50  slope=+0.00  MSE A=1.00  B=1.00  aligned MSE=0.00
# A fraction=0.75  slope=+0.50  MSE A=0.25  B=2.25  aligned MSE=0.00
