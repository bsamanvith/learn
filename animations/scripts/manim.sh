#!/usr/bin/env bash
# Renders a Manim scene with the repo's Manim, from any folder.
#
#   animations/scripts/manim.sh scenes/hello.py Hello -ql      quick 480p draft
#   animations/scripts/manim.sh scenes/hello.py Hello -qh      1080p final
#   animations/scripts/manim.sh scenes/hello.py Hello -s       last frame only, as a PNG
#
# The file path is relative to animations/manim/. Output goes to animations/manim/media/.
set -euo pipefail
MANIM_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../manim" && pwd)"
export PATH="$HOME/Library/TinyTeX/bin/universal-darwin:$PATH"
[[ -x "$MANIM_DIR/.venv/bin/manim" ]] || { echo "Manim isn't installed yet: run animations/setup.sh --manim" >&2; exit 1; }
cd "$MANIM_DIR"
exec .venv/bin/manim render "$@"
