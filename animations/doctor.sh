#!/usr/bin/env bash
# Says what's installed and what's missing for the animation tools. Changes nothing.
#   animations/doctor.sh
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$HOME/Library/TinyTeX/bin/universal-darwin:$PATH"
ok() { printf '  \033[32mok\033[0m   %-14s %s\n' "$1" "$2"; }
no() { printf '  \033[31mmiss\033[0m %-14s %s\n' "$1" "$2"; }
check() { # name, command that prints a version, hint if missing
  local v; if v="$(eval "$2" 2>/dev/null | head -1)" && [[ -n $v ]]; then ok "$1" "$v"; else no "$1" "$3"; fi
}

echo "System"
check ffmpeg   "ffmpeg -version | awk '{print \$3}'"              "brew install ffmpeg"
check cairo    "pkg-config --modversion cairo"                   "brew install cairo pkgconf"
check pango    "pkg-config --modversion pangocairo"              "brew install pango pkgconf"
check uv       "uv --version"                                    "brew install uv"
check node     "node --version"                                  "brew install node"
echo "Manim"
check manim    "$HERE/manim/.venv/bin/manim --version"           "animations/setup.sh --manim"
check latex    "latex --version | head -1"                       "optional, for equations: animations/setup.sh --latex"
check dvisvgm  "dvisvgm --version"                               "optional, for equations: animations/setup.sh --latex"
echo "Remotion"
check remotion "cd '$HERE/remotion' && node -p \"require('remotion/package.json').version\"" "animations/setup.sh --remotion"
