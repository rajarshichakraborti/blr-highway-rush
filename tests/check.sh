#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/pack-browser.mjs --check
for script in ./*.js; do node --check "$script"; done
for suite in tests/*.cjs; do
  # The manual driving pilot is separate from regression tests.
  if [[ "$suite" == tests/daily-pilot.cjs ]]; then continue; fi
  echo "Testing $suite"
  node "$suite"
done
