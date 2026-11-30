"""Exact binary channel and optimal one-molecule feedback, in kBT units."""
import numpy as np


def entropy(p):
    nonzero = p[p > 0]
    return -np.sum(nonzero * np.log(nonzero))


for p_left, error in [(0.5,0.), (0.5,0.1), (0.5,0.5), (0.25,0.1)]:
    prior = np.array([p_left, 1 - p_left])
    channel = np.array([[1 - error, error], [error, 1 - error]])
    joint = prior[:, None] * channel
    record = joint.sum(axis=0)
    posterior = joint / record
    work = 0.
    for x, y in np.argwhere(joint > 0):
        work += joint[x,y] * np.log(posterior[x,y] / prior[x])
    info = entropy(prior) + entropy(record) - entropy(joint)
    assert np.isclose(work, info)
    print(f"p(L)={p_left:g}, error={error:g}: mean feedback work {work:.6f}, "
          f"record reset bound {entropy(record):.6f}, residual {work-entropy(record):.6f}")

