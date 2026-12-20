"""Gradient descent on a 1-D loss: a ball rolls downhill, one step per update.

The 3Blue1Brown-style example: axes, a plotted curve, a moving dot driven by a
ValueTracker, and equations that update as it goes. Equations go through tex() in
palette.py: real LaTeX once `animations/setup.sh --latex` has run, plain text before.

    animations/scripts/manim.sh scenes/gradient_descent.py GradientDescent -ql
"""

from manim import (
    Axes, Create, DashedLine, Dot, FadeIn, Scene, Text, ValueTracker, Write,
    always_redraw, DOWN, RIGHT, UL, UP, UR,
)

from palette import ACCENT, BAD, GOOD, INK, MUTED, tex


def loss(x: float) -> float:
    return 0.5 * (x - 1) ** 2 + 0.5


def grad(x: float) -> float:
    return x - 1


class GradientDescent(Scene):
    def construct(self):
        axes = Axes(
            x_range=[-3, 4, 1], y_range=[0, 9, 2], x_length=9, y_length=5,
            axis_config={"color": MUTED, "include_tip": False},
        ).shift(DOWN * 0.4)
        labels = axes.get_axis_labels(tex("w", color=INK), tex("L(w)", color=INK))
        curve = axes.plot(loss, x_range=[-3, 4], color=INK)

        title = Text("Gradient descent", color=INK).scale(0.7).to_corner(UL)
        rule = tex(r"w \leftarrow w - \eta\,L'(w)", "w ← w − η·L′(w)", color=INK).to_corner(UR)

        self.play(Create(axes), Write(labels), Write(title))
        self.play(Create(curve), Write(rule))

        w = ValueTracker(-2.6)
        ball = always_redraw(
            lambda: Dot(axes.c2p(w.get_value(), loss(w.get_value())), color=ACCENT, radius=0.12)
        )
        drop = always_redraw(
            lambda: DashedLine(
                axes.c2p(w.get_value(), 0), axes.c2p(w.get_value(), loss(w.get_value())),
                color=MUTED,
            )
        )
        readout = always_redraw(
            lambda: tex(
                rf"w = {w.get_value():.2f},\quad L'(w) = {grad(w.get_value()):.2f}",
                f"w = {w.get_value():.2f}   L′(w) = {grad(w.get_value()):.2f}",
                color=BAD if abs(grad(w.get_value())) > 0.05 else GOOD,
            ).scale(0.8).next_to(rule, DOWN, aligned_edge=RIGHT)
        )
        self.play(FadeIn(ball), Create(drop), Write(readout))

        eta = 0.45
        for _ in range(8):
            x = w.get_value()
            self.play(w.animate.set_value(x - eta * grad(x)), run_time=0.6)

        done = Text("converged: slope is zero", color=GOOD).scale(0.5)
        done.next_to(axes.c2p(1, loss(1)), UP * 2)
        self.play(Write(done))
        self.wait(1)
