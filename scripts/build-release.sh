#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
VERSION="$(tr -d '[:space:]' < "$ROOT_DIR/VERSION")"
COMMIT="dev"

if command -v git >/dev/null 2>&1 && git -C "$ROOT_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  COMMIT="$(git -C "$ROOT_DIR" rev-parse --short HEAD)"
fi

GOOS="${GOOS:-linux}"
GOARCH="${GOARCH:-amd64}"
NODE_BIN_DIR="${NODE_BIN_DIR:-/opt/homebrew/opt/node@22/bin}"

mkdir -p "$DIST_DIR"
rm -rf "$DIST_DIR/api" "$DIST_DIR/web"
mkdir -p "$DIST_DIR/api" "$DIST_DIR/web"

echo "Building API for $GOOS/$GOARCH version $VERSION commit $COMMIT"
CGO_ENABLED=0 GOOS="$GOOS" GOARCH="$GOARCH" \
  go build \
  -ldflags "-X forgepanel/pkg/version.Current=$VERSION -X forgepanel/pkg/version.Commit=$COMMIT" \
  -o "$DIST_DIR/api/forgepanel-api" \
  ./cmd/server

echo "Building web standalone bundle"
(
  cd "$ROOT_DIR/web"
  export PATH="$NODE_BIN_DIR:$PATH"
  npm ci
  NEXT_TELEMETRY_DISABLED=1 npm run build
)

cp -R "$ROOT_DIR/web/.next/standalone/." "$DIST_DIR/web/"
mkdir -p "$DIST_DIR/web/.next"
cp -R "$ROOT_DIR/web/.next/static" "$DIST_DIR/web/.next/static"

if [[ -d "$ROOT_DIR/web/public" ]]; then
  cp -R "$ROOT_DIR/web/public" "$DIST_DIR/web/public"
fi

cp "$ROOT_DIR/deploy/systemd/forgepanel-api.service" "$DIST_DIR/"
cp "$ROOT_DIR/deploy/systemd/forgepanel-web.service" "$DIST_DIR/"
cp "$ROOT_DIR/deploy/nginx/forgepanel.conf" "$DIST_DIR/"
cp "$ROOT_DIR/deploy/sudoers/forgepanel" "$DIST_DIR/forgepanel.sudoers"
cp "$ROOT_DIR/deploy/env/api.env.example" "$DIST_DIR/api.env.example"
cp "$ROOT_DIR/deploy/env/web.env.example" "$DIST_DIR/web.env.example"

echo "Release artifacts written to $DIST_DIR"
