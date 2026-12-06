#!/usr/bin/env bash
# Smoke-test the /ask endpoint locally.
# Usage: ./test_api.sh [base_url]
# Examples:
#   ./test_api.sh                           # defaults to http://localhost:8000
#   ./test_api.sh http://localhost:8000

set -euo pipefail
BASE="${1:-http://localhost:8000}"

echo "=== health ==="
curl -s "${BASE}/health" | python3 -m json.tool

echo ""
echo "=== models ==="
curl -s "${BASE}/models" | python3 -m json.tool

echo ""
echo "=== /ask with a plain-text file ==="
# Create a tiny temp file
TMP=$(mktemp /tmp/test_XXXXXX.txt)
echo "The sky is blue. Water is wet. 2+2=4." > "$TMP"

curl -s -X POST "${BASE}/ask" \
  --form "file=@${TMP};type=text/plain" \
  --form "prompt=Summarise the facts in this file in one sentence." \
  | python3 -m json.tool

rm -f "$TMP"
echo ""
echo "Done."
