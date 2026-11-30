"""A reversible Carnot device in parallel with a passive hot-to-cold heat leak."""
import numpy as np

hot, cold, delta_s = 500., 300., 1.  # K, K and J/K per cycle
work = (hot - cold)*delta_s
for fraction in (0., 0.25, 0.75):
    leak = fraction*cold*delta_s
    hot_input = hot*delta_s + leak
    cold_output = cold*delta_s + leak
    cold_extracted = cold*delta_s - leak
    hot_delivered = hot*delta_s - leak
    entropy_produced = leak*(1/cold - 1/hot)
    balances = np.array([hot_input-cold_output-work,
                         hot_delivered-cold_extracted-work])
    assert np.allclose(balances, 0.)
    print(f"leak={leak:g} J: W={work:g} J; engine efficiency {work/hot_input:.4f}; "
          f"refrigerator COP {cold_extracted/work:.4f}; heating COP {hot_delivered/work:.4f}; "
          f"entropy production {entropy_produced:.4f} J/K")

