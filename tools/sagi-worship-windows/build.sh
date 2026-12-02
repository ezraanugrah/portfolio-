#!/bin/bash
# Builds SAGI-WORSHIP.exe for Windows (64-bit) into assets/apps/, the file
# behind the portfolio's "Unduh Aplikasi" button. Runs on macOS (needs Go,
# Python 3 and `sips` for the icon).
set -euo pipefail
cd "$(dirname "$0")"

EXE=../../assets/apps/SAGI-WORSHIP.exe
mkdir -p "$(dirname "$EXE")"

python3 make-syso.py
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-H windowsgui -s -w" -o "$EXE" .

echo "Built $EXE"
