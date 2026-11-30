"""Apply a passive x boost to the electromagnetic tensor; c=1, metric +---."""
import numpy as np


def tensor(e,b):
    ex,ey,ez=e
    bx,by,bz=b
    return np.array([[0,-ex,-ey,-ez],[ex,0,-bz,by],[ey,bz,0,-bx],[ez,-by,bx,0]],float)


def transform(e,b,beta):
    gamma=1/np.sqrt(1-beta**2)
    mat=np.eye(4)
    mat[:2,:2]=gamma*np.array([[1,-beta],[-beta,1]])
    boosted=mat @ tensor(e,b) @ mat.T
    return -boosted[0,1:], np.array([-boosted[2,3],-boosted[3,1],-boosted[1,2]])


if __name__ == "__main__":
    for e,b in [([0,1,0],[0,0,0.5]),([0,0.5,0],[0,0,1]),([0,1,0],[0,0,1]),([0,1,0],[0,0.4,0.5])]:
        e,b=np.array(e),np.array(b)
        for beta in (-0.8,0.5,0.8):
            ep,bp=transform(e,b,beta)
            assert np.isclose(ep@ep-bp@bp,e@e-b@b)
            assert np.isclose(ep@bp,e@b)
            if beta==0.5:
                print(f"E={e}, cB={b}: E'={np.round(ep,6)}, cB'={np.round(bp,6)}")

