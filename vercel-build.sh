#!/usr/bin/env bash
# Builds the React site in web/ into a folder of static files.
# Vercel runs this for the preview. The GitHub Pages workflow
# (.github/workflows/deploy.yml) runs the same build and adds the CNAME file.
# Usage: bash vercel-build.sh [output-dir]   (default: _site)
set -euo pipefail
cd "$(dirname "$0")"
OUT="${1:-_site}"
(cd web && npm ci --no-audit --no-fund && npm run build)
rm -rf "$OUT"
mkdir -p "$OUT"
cp -r web/out/. "$OUT/"
echo "Built $(find "$OUT" -type f | wc -l) files into $OUT"
