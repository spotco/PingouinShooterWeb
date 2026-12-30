#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "Serving Pingouin Shooter on http://localhost:8105"
exec python3 -m http.server 8105
