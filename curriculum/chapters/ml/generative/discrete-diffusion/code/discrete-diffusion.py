prior_a, beta = 0.7, 0.25
a, b, mask = prior_a, 1-prior_a, 0.0
for t in range(1, 6):
    new_mask = beta * (a+b)
    a, b, mask = (1-beta)*a, (1-beta)*b, mask+new_mask
    reverse_reveal = new_mask / mask
    assert abs(a+b+mask-1) < 1e-12
    print(f"step={t} visible={a+b:.3f} masked={mask:.3f} P(previous visible | mask)={reverse_reveal:.3f}")

# step=1 visible=0.750 masked=0.250 P(previous visible | mask)=1.000
# step=2 visible=0.562 masked=0.438 P(previous visible | mask)=0.429
# step=3 visible=0.422 masked=0.578 P(previous visible | mask)=0.243
# step=4 visible=0.316 masked=0.684 P(previous visible | mask)=0.154
# step=5 visible=0.237 masked=0.763 P(previous visible | mask)=0.104
