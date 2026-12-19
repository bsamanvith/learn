#!/usr/bin/env bash
# Sets up the code-driven animation tools on a Mac. Safe to run again: every step checks first.
#
#   animations/setup.sh            Manim + Remotion (no LaTeX)
#   animations/setup.sh --latex    also install TinyTeX, so Manim can typeset equations (MathTex)
#   animations/setup.sh --manim    only Manim        animations/setup.sh --remotion   only Remotion
#
# What it installs, and where:
#   Homebrew:  cairo, pango, pkgconf, ffmpeg   (system libraries Manim draws and encodes with)
#   Manim:     animations/manim/.venv          (a private Python environment, made with uv)
#   Remotion:  animations/remotion/node_modules (npm, its own lockfile; not part of the pnpm workspace)
#   LaTeX:     ~/Library/TinyTeX               (only with --latex; ~300 MB, no admin password)
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
want_manim=1 want_remotion=1 want_latex=0
for arg in "$@"; do
  case "$arg" in
    --manim) want_remotion=0 ;;
    --remotion) want_manim=0 ;;
    --latex) want_latex=1 ;;
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

step() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
need() { command -v "$1" >/dev/null 2>&1; }

if [[ $want_manim == 1 ]]; then
  step "System libraries (Homebrew)"
  need brew || { echo "Homebrew is missing. Install it from https://brew.sh and run this again." >&2; exit 1; }
  for f in cairo pango pkgconf ffmpeg; do
    if brew list --formula "$f" >/dev/null 2>&1; then echo "ok  $f"; else HOMEBREW_NO_AUTO_UPDATE=1 brew install "$f"; fi
  done

  step "Manim Community Edition (animations/manim/.venv)"
  need uv || { echo "uv is missing: brew install uv" >&2; exit 1; }
  cd "$HERE/manim"
  [[ -x .venv/bin/python ]] || uv venv --python 3.12 .venv
  uv pip install --python .venv/bin/python -r requirements.txt
  .venv/bin/manim --version
fi

if [[ $want_latex == 1 ]]; then
  step "LaTeX for equations (TinyTeX)"
  export PATH="$HOME/Library/TinyTeX/bin/universal-darwin:$PATH"
  if ! need tlmgr; then
    # Official TinyTeX installer (https://yihui.org/tinytex/). Installs into your home folder; no sudo.
    curl -fsSL https://yihui.org/tinytex/install-bin-unix.sh | sh
  fi
  # The packages Manim's docs list for a minimal TeX install.
  tlmgr install amsmath babel-english cbfonts-fd cm-super count1to doublestroke dvisvgm everysel \
    fontspec frcursive fundus-calligra gnu-freefont jknapltx latex-bin mathastext microtype \
    multitoc physics preview prelim2e ragged2e relsize rsfs setspace standalone tipa wasy \
    wasysym xcolor xetex xkeyval
  echo "LaTeX ready: $(command -v latex)"
  echo "If a new terminal can't find 'latex', add this line to ~/.zshrc:"
  echo '  export PATH="$HOME/Library/TinyTeX/bin/universal-darwin:$PATH"'
fi

if [[ $want_remotion == 1 ]]; then
  step "Remotion (animations/remotion/node_modules)"
  need node || { echo "Node.js is missing: brew install node" >&2; exit 1; }
  cd "$HERE/remotion"
  # npm ci installs exactly what package-lock.json says. Remotion downloads its own headless browser on first render.
  if [[ -f package-lock.json ]]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi
  npx remotion versions
fi

step "Done. Check everything with: animations/doctor.sh"
