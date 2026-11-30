"""Single photons with normalised Gaussian temporal modes at a balanced beam splitter."""
import numpy as np


def coincidence(delay, indistinguishable_fraction):
    times=np.linspace(-16,16,20001)
    f=np.exp(-times**2/4)
    g=np.exp(-(times-delay)**2/4)
    overlap=np.vdot(f,g)/np.sqrt(np.vdot(f,f)*np.vdot(g,g))
    prediction=0.5*(1-indistinguishable_fraction*np.exp(-delay**2/4))
    value=0.5*(1-indistinguishable_fraction*abs(overlap)**2)
    np.testing.assert_allclose(value,prediction,atol=1e-12)
    return value


if __name__ == "__main__":
    for d,m in ((0,1),(2,1),(0,0.6),(2,0)):
        print(f"delay {d}, internal overlap squared {m:g}: P(coincidence)={coincidence(d,m):.6f}")
    r=0.5
    variances=np.exp(np.array([-2*r,2*r]))/2
    np.testing.assert_allclose(variances.prod(),0.25)
    print(f"squeeze r={r}: variances {variances[0]:.6f}, {variances[1]:.6f}")
