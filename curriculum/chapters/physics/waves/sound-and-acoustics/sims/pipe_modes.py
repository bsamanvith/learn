"""Pipe fundamental and overtone frequencies from a cell-centred wave operator."""
import numpy as np


def modes(length, closed_left, speed, cells=128):
    dx=length/cells
    diag=np.full(cells,2.0)
    # Antisymmetric pressure ghost for an open end, symmetric for a rigid end.
    diag[0]+= -1 if closed_left else 1
    diag[-1]+=1
    operator=np.diag(diag)-np.diag(np.ones(cells-1),1)-np.diag(np.ones(cells-1),-1)
    numerical=speed*np.sqrt(np.linalg.eigvalsh(operator)[:4])/(2*np.pi*dx)
    n=np.arange(1,5)
    theory=(2*n-1)*speed/(4*length) if closed_left else n*speed/(2*length)
    np.testing.assert_allclose(numerical,theory,rtol=0.0005)
    return numerical,theory


if __name__ == "__main__":
    c=np.sqrt(1.4*287.05*293.15)
    print(f"dry ideal air at 20 C: c={c:.4f} m/s")
    for rigid in (False,True):
        numerical,exact=modes(1,rigid,c)
        print(f"rigid left={rigid}: numerical Hz {numerical.round(3)}, continuum {exact.round(3)}")
    v,absorption=180,30
    print(f"Sabine example: RT60={24*np.log(10)*v/(c*absorption):.5f} s")
    print(f"doubled intensity: {10*np.log10(2):.5f} dB; doubled pressure: {20*np.log10(2):.5f} dB")
