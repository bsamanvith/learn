for h in (4, 8, 12, 16, 24):
    real = 10 * 0.90**h
    imagined = 10 * 0.95**h
    take_route = imagined > 3
    received = real if take_route else 3
    regret = max(real, 3) - received
    print(f"h={h:2d}  model={imagined:.2f}  real={real:.2f}  "
          f"choice={'route' if take_route else 'bank'}  regret={regret:.2f}")

# h= 4  model=8.15  real=6.56  choice=route  regret=0.00
# h= 8  model=6.63  real=4.30  choice=route  regret=0.00
# h=12  model=5.40  real=2.82  choice=route  regret=0.18
# h=16  model=4.40  real=1.85  choice=route  regret=1.15
# h=24  model=2.92  real=0.80  choice=bank  regret=0.00
