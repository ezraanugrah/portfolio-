#!/bin/bash
# Makes the portfolio PDF (A4) and the single long image from portfolio.html,
# saving them in the Portofolio folder:
#   Portofolio-Ezra-Alfa-Anugrahni.pdf
#   Portofolio-Ezra-Alfa-Anugrahni.jpg
#
# Needs Google Chrome and the folder served over HTTP so the page can load
# the site's images. From the Portofolio folder:
#   python3 -m http.server 5500 &
#   tools/portfolio-export/export.sh
set -euo pipefail
cd "$(dirname "$0")/../.."

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PAGE="http://localhost:5500/tools/portfolio-export/portfolio.html"
NAME="Portofolio-Ezra-Alfa-Anugrahni"
PROFILE="$(mktemp -d)"
trap 'rm -rf "$PROFILE"' EXIT
run_chrome() {
  "$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$PROFILE" \
    --virtual-time-budget=20000 "$@" 2>/dev/null
}

# PDF: A4 pages, cover first, page numbers in the footer.
run_chrome --no-pdf-header-footer --print-to-pdf="$PWD/$NAME.pdf" "$PAGE" >/dev/null

# Image: the page lays itself out as one column (?mode=image) and reports its
# height once fonts and images are in; then it is captured whole at 2x.
HEIGHT=$(run_chrome --window-size=794,1200 --dump-dom "$PAGE?mode=image" |
  grep -o 'data-height="[0-9]*"' | grep -o '[0-9]*')
run_chrome --hide-scrollbars --default-background-color=FFFFFFFF --force-device-scale-factor=2 \
  --window-size=794,"$HEIGHT" --screenshot="$PROFILE/long.png" "$PAGE?mode=image" >/dev/null
sips -s format jpeg -s formatOptions 88 "$PROFILE/long.png" --out "$PWD/$NAME.jpg" >/dev/null

ls -lh "$NAME.pdf" "$NAME.jpg"
