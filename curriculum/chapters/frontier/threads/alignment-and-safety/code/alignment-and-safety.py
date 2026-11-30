for n in (1, 2, 4, 8, 16):
    all_terse = 0.40**n
    no_verbose_error = 0.75**n
    proxy = 1 + (1-all_terse) + (1-no_verbose_error)
    oracle = 1 - 0.25**n
    print(f"n={n:2d}  proxy={proxy:.3f}  selected correct={no_verbose_error:.3f}  "
          f"correct available={oracle:.3f}")

# n= 1  proxy=1.850  selected correct=0.750  correct available=0.750
# n= 2  proxy=2.277  selected correct=0.562  correct available=0.938
# n= 4  proxy=2.658  selected correct=0.316  correct available=0.996
# n= 8  proxy=2.899  selected correct=0.100  correct available=1.000
# n=16  proxy=2.990  selected correct=0.010  correct available=1.000
