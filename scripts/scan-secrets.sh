#!/usr/bin/env bash
set -euo pipefail

# Lightweight local secret scan for accidental commits.
PATTERN='(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN (RSA|EC|OPENSSH|DSA) PRIVATE KEY-----|sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35})'

FILES=$(find . -type f \
  -not -path '*/.git/*' \
  -not -path '*/node_modules/*' \
  -not -name '*.lock' \
  -not -name '*.png' \
  -not -name '*.jpg' \
  -not -name '*.jpeg' \
  -not -name '*.gif')

if [[ -z "$FILES" ]]; then
  echo "secret scan ok (no files)"
  exit 0
fi

if grep -RInE "$PATTERN" $FILES >/tmp/moonshine-secret-scan.txt 2>/dev/null; then
  echo "potential secret found:"
  cat /tmp/moonshine-secret-scan.txt
  exit 1
fi

echo "secret scan ok"
