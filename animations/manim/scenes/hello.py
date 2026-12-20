"""Smoke test: needs no LaTeX. Proves Manim, Cairo, Pango and ffmpeg all work.

    animations/scripts/manim.sh scenes/hello.py Hello -ql
"""

from manim import Circle, Create, FadeOut, Scene, Square, Text, Transform, Write, UP

from palette import ACCENT, DATA, INK


class Hello(Scene):
    def construct(self):
        title = Text("learn", color=INK).scale(1.4).to_edge(UP)
        circle = Circle(radius=1.5, color=DATA)
        square = Square(side_length=3, color=ACCENT)

        self.play(Write(title))
        self.play(Create(circle))
        self.play(Transform(circle, square))
        self.wait(0.5)
        self.play(FadeOut(circle), FadeOut(title))
