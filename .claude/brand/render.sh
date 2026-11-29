#!/usr/bin/env sh
# Re-renders the share image and touch icon from the HTML sources in this folder.
# Usage (Git Bash, from the project root):  sh .claude/brand/render.sh
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
ROOT="$(cd "$(dirname "$0")/../.." && pwd -W 2>/dev/null || pwd)"
"$EDGE" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=4000 \
  --window-size=1200,630 --screenshot="$ROOT/assets/og-image.png" "file:///$ROOT/.claude/brand/og.html"
"$EDGE" --headless=new --disable-gpu --hide-scrollbars \
  --window-size=180,180 --screenshot="$ROOT/assets/apple-touch-icon.png" "file:///$ROOT/.claude/brand/icon.html"
