#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NEW_VERSION="${1:-}"

if [[ -z "$NEW_VERSION" ]]; then
  echo "Usage: ./scripts/bump-version.sh <major.minor.patch>"
  exit 1
fi

if [[ ! "$NEW_VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "Version must use semantic versioning: <major.minor.patch>"
  exit 1
fi

printf '%s\n' "$NEW_VERSION" > "$ROOT_DIR/VERSION"

VERSION="$NEW_VERSION" node <<'EOF'
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const version = process.env.VERSION;

const pkgPath = path.join(root, "web", "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
pkg.version = version;
fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
EOF

VERSION="$NEW_VERSION" node <<'EOF'
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const version = process.env.VERSION;
const filePath = path.join(root, "pkg", "version", "version.go");

const current = fs.readFileSync(filePath, "utf8");
const next = current.replace(/Current = ".*?"/, `Current = "${version}"`);

fs.writeFileSync(filePath, next);
EOF

echo "Updated version to $NEW_VERSION in:"
echo "- VERSION"
echo "- pkg/version/version.go"
echo "- web/package.json"
echo
echo "Remember to update CHANGELOG.md before tagging a release."

