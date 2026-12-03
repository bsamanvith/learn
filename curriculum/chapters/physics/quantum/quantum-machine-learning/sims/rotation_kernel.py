"""Compare a two-feature classical representation with a one-qubit feature map."""
import numpy as np

x = np.linspace(-np.pi,np.pi,11)
states = np.column_stack((np.cos(x/2), np.sin(x/2)))
gram = abs(states @ states.T)**2
features = np.column_stack((np.ones(len(x)),np.cos(x),np.sin(x)))/np.sqrt(2)
assert np.allclose(gram, features @ features.T)
assert np.linalg.eigvalsh(gram).min()>-1e-12
assert np.linalg.matrix_rank(gram)==3
for t in (-1., 0., 0.7):
    z = lambda angle: np.cos(x+angle)
    shifted = (z(t+np.pi/2)-z(t-np.pi/2))/2
    step = 1e-5
    assert np.allclose(shifted,(z(t+step)-z(t-step))/(2*step))
    print(f"parameter={t:g} largest derivative error={np.max(abs(shifted+np.sin(x+t))):.3g}")
print("kernel rank",np.linalg.matrix_rank(gram))
