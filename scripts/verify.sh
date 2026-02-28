#!/usr/bin/env bash
set -euo pipefail

for f in package.json openclaw.plugin.json index.ts README.md LICENSE CHANGELOG.md .env.example scripts/scan-secrets.sh; do
  [[ -f "$f" ]] || { echo "missing file: $f"; exit 1; }
done

node <<'NODE'
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const manifest = JSON.parse(fs.readFileSync('openclaw.plugin.json', 'utf8'));

if (pkg.name !== manifest.id) {
  console.error(`id mismatch: package.name=${pkg.name}, manifest.id=${manifest.id}`);
  process.exit(1);
}

if (!pkg.openclaw || !Array.isArray(pkg.openclaw.extensions) || pkg.openclaw.extensions.length === 0) {
  console.error('package.json missing openclaw.extensions');
  process.exit(1);
}

if (!manifest.configSchema || manifest.configSchema.type !== 'object') {
  console.error('manifest missing object configSchema');
  process.exit(1);
}

console.log('verify ok');
NODE
