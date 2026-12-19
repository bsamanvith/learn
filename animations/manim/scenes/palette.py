"""The learn site's dark-theme colours (tools/widgets/tokens.css), for Manim scenes.

Import them instead of Manim's built-in BLUE/YELLOW so videos match the site:

    from palette import INK, MUTED, DATA, ACCENT, GOOD, PURPLE
"""

BG = "#131a1a"      # background (also set in manim.cfg)
INK = "#e4ebe8"     # main text and axes
MUTED = "#9aaba7"   # secondary text, grid lines
PANEL = "#1e2928"   # boxes behind text
DATA = "#7cc4d8"    # data points, first series (event A)
ACCENT = "#fb923c"  # the thing to look at (event B)
PURPLE = "#c4a5f0"  # overlap / third series
GOOD = "#6fcf97"    # correct, fitted line, "converged"
BAD = "#f97066"     # error, residuals


# --- Equations -------------------------------------------------------------------------------
# MathTex needs LaTeX (animations/setup.sh --latex). Until it's installed, tex() falls back to
# plain Text with a readable version of the formula, so every scene still renders.
import shutil as _shutil

HAS_LATEX = bool(_shutil.which("latex") and _shutil.which("dvisvgm"))


def tex(latex: str, plain: str | None = None, **kwargs):
    """MathTex(latex) when LaTeX is installed, else Text(plain or latex)."""
    from manim import MathTex, Text

    if HAS_LATEX:
        return MathTex(latex, **kwargs)
    return Text(plain if plain is not None else latex, font_size=kwargs.pop("font_size", 40), **kwargs)
