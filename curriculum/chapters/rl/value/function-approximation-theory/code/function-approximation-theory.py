for q in (0, 0.25, 1/3, 0.5, 0.8):
    moment = q*(1-0.9*2) + (1-q)*2*(2-0.9*2)
    covariance = q + (1-q)*4
    td = projected = 1.
    for _ in range(50):
        td -= 0.2 * moment * td
        projected -= 0.2 * moment**2 * projected / covariance
    print(f"P(A)={q:.3f}  A={moment:+.3f}  "
          f"TD={td:.4f}  projected={projected:.4f}")

# P(A)=0.000  A=+0.400  TD=0.0155  projected=0.6692
# P(A)=0.250  A=+0.100  TD=0.3642  projected=0.9697
# P(A)=0.333  A=+0.000  TD=1.0000  projected=1.0000
# P(A)=0.500  A=-0.200  TD=7.1067  projected=0.8519
# P(A)=0.800  A=-0.560  TD=201.9479  projected=0.1354
