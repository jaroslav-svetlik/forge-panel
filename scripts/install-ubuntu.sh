#!/usr/bin/env bash
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run as root."
  exit 1
fi

if [[ ! -f /etc/os-release ]]; then
  echo "Unable to detect operating system."
  exit 1
fi

. /etc/os-release

if [[ "${ID:-}" != "ubuntu" ]]; then
  echo "This installer supports Ubuntu only."
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
INSTALL_ROOT="/opt/forgepanel"
CONFIG_ROOT="/etc/forgepanel"
API_BINARY="$DIST_DIR/api/forgepanel-api"
WEB_DIST="$DIST_DIR/web"

if [[ ! -x "$API_BINARY" ]]; then
  echo "Missing API release artifact: $API_BINARY"
  echo "Run ./scripts/build-release.sh first."
  exit 1
fi

if [[ ! -f "$WEB_DIST/server.js" ]]; then
  echo "Missing web standalone bundle: $WEB_DIST/server.js"
  echo "Run ./scripts/build-release.sh first."
  exit 1
fi

apt-get update
apt-get install -y nginx ca-certificates rsync

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required on the target server for the standalone web UI."
  echo "Install Node.js 20+ or 22 LTS, then rerun this installer."
  exit 1
fi

NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [[ "$NODE_MAJOR" -lt 20 ]]; then
  echo "Detected Node.js $(node -v), but ForgePanel expects Node.js 20+ for the web UI."
  echo "Install Node.js 20+ or 22 LTS, then rerun this installer."
  exit 1
fi

if ! id -u forgepanel >/dev/null 2>&1; then
  useradd --system --home "$INSTALL_ROOT" --shell /usr/sbin/nologin forgepanel
fi

mkdir -p "$INSTALL_ROOT/bin" "$INSTALL_ROOT/web" "$CONFIG_ROOT"

install -m 0755 "$API_BINARY" "$INSTALL_ROOT/bin/forgepanel-api"
rsync -a --delete "$WEB_DIST/" "$INSTALL_ROOT/web/"

if [[ ! -f "$CONFIG_ROOT/api.env" ]]; then
  install -m 0640 "$ROOT_DIR/deploy/env/api.env.example" "$CONFIG_ROOT/api.env"
fi

if [[ ! -f "$CONFIG_ROOT/web.env" ]]; then
  install -m 0640 "$ROOT_DIR/deploy/env/web.env.example" "$CONFIG_ROOT/web.env"
fi

chown -R forgepanel:forgepanel "$INSTALL_ROOT/web"

install -m 0644 "$ROOT_DIR/deploy/systemd/forgepanel-api.service" /etc/systemd/system/forgepanel-api.service
install -m 0644 "$ROOT_DIR/deploy/systemd/forgepanel-web.service" /etc/systemd/system/forgepanel-web.service
install -m 0644 "$ROOT_DIR/deploy/nginx/forgepanel.conf" /etc/nginx/sites-available/forgepanel.conf
install -m 0440 "$ROOT_DIR/deploy/sudoers/forgepanel" /etc/sudoers.d/forgepanel

ln -sfn /etc/nginx/sites-available/forgepanel.conf /etc/nginx/sites-enabled/forgepanel.conf
rm -f /etc/nginx/sites-enabled/default

visudo -cf /etc/sudoers.d/forgepanel
systemctl daemon-reload
systemctl enable forgepanel-api.service
systemctl enable forgepanel-web.service
systemctl restart forgepanel-api.service
systemctl restart forgepanel-web.service
nginx -t
systemctl reload nginx

echo
echo "ForgePanel installed."
echo "Edit these files before exposing the panel publicly:"
echo "- $CONFIG_ROOT/api.env"
echo "- $CONFIG_ROOT/web.env"
echo "- /etc/nginx/sites-available/forgepanel.conf"
echo
echo "Recommended next steps:"
echo "- Set SYSTEM_MOCK_MODE=false only after validating privileged provisioning behavior."
echo "- Replace panel.example.com with your real hostname."
echo "- Add TLS termination in nginx or with Certbot."
