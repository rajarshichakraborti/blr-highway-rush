#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for suite in scripts/*.cjs; do
  echo "Testing $suite"
  case "$suite" in
    scripts/a4-road-mode.cjs|scripts/cinematic-motion.cjs|scripts/road-feel.cjs) node "$suite" public ;;
    *) node "$suite" ;;
  esac
done
