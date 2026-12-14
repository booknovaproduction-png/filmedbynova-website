#!/usr/bin/env bash
# Builds the site for Vercel. Same merge step as the GitHub Pages workflow
# (.github/workflows/deploy.yml), without the CNAME file.
# Usage: bash vercel-build.sh [output-dir]   (default: _site)
set -euo pipefail
cd "$(dirname "$0")"
OUT="${1:-_site}"
rm -rf "$OUT"
mkdir -p "$OUT/media"
cp -r 3/. "$OUT/"
cp [0-9]*/media/* "$OUT/media/"
for f in DSC*.jpg; do
  if [ -e "$f" ]; then cp "$f" "$OUT/media/portrait-${f#DSC}"; fi
done
echo "Built $(find "$OUT" -type f | wc -l) files into $OUT"
