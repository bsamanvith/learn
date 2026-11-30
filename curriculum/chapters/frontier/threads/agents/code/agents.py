p = 0.9
for h in (1, 4, 8, 16, 32):
    single = p**h
    retry = (1 - (1-p)**2)**h
    print(f"target={h:2d}  single={single:.3f}  verified-retry={retry:.3f}  "
          f"action caps={h}/{2*h}")

# target= 1  single=0.900  verified-retry=0.990  action caps=1/2
# target= 4  single=0.656  verified-retry=0.961  action caps=4/8
# target= 8  single=0.430  verified-retry=0.923  action caps=8/16
# target=16  single=0.185  verified-retry=0.851  action caps=16/32
# target=32  single=0.034  verified-retry=0.725  action caps=32/64
