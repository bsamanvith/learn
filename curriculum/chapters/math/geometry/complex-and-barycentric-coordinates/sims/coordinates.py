"""Check altitude intersections and signed area reconstruction without external packages."""
from cmath import rect


def dot(u, v):
    return (u * v.conjugate()).real


def cross(u, v):
    return (u.conjugate() * v).imag


def altitude_intersection(a, b, c):
    normal_a, normal_b = b - c, c - a
    rhs_a, rhs_b = dot(a, normal_a), dot(b, normal_b)
    determinant = cross(normal_a, normal_b)
    return complex(
        (rhs_a * normal_b.imag - normal_a.imag * rhs_b) / determinant,
        (normal_a.real * rhs_b - rhs_a * normal_b.real) / determinant,
    )


def area_weights(a, b, c, p):
    total = cross(b - a, c - a)
    return tuple(cross(v - p, w - p) / total for v, w in [(b, c), (c, a), (a, b)])


if __name__ == "__main__":
    for triangle in [(1, 1j, -1), (1, 1j, (-3-4j)/5), tuple(rect(1, t) for t in (0.2, 2, 4))]:
        h = altitude_intersection(*triangle)
        assert abs(h - sum(triangle)) < 1e-12
        print(f"Altitude intersection {h.real:.4f}, {h.imag:.4f}")
    for p in [1+0.5j, 3+1j, -2-2j]:
        weights = area_weights(0, 4, 2j, p)
        assert abs(sum(weights)-1) < 1e-12
        assert abs(weights[1]*4 + weights[2]*2j - p) < 1e-12
        print(f"Point {p}: weights {weights}")
