"""Check a phase oracle and reflection against the symmetric two-level solution."""
import numpy as np

for n in (2, 3, 4, 5):
    size = 2**n
    uniform = np.ones(size) / np.sqrt(size)
    for marked in (1, 2, 3):
        state = uniform.copy()
        angle = np.arcsin(np.sqrt(marked/size))
        for step in range(9):
            success = state[:marked] @ state[:marked]
            assert np.isclose(success, np.sin((2*step+1)*angle)**2)
            assert np.isclose(state @ state, 1)
            if step < 3:
                print(f"N={size} M={marked} step={step} P={success:.6f}")
            state[:marked] *= -1
            state = 2*uniform*np.dot(uniform,state) - state
