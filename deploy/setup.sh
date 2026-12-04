#!/usr/bin/env bash
# Installs or updates tools.ansaridanish.com on an Ubuntu server. Safe to run again at any time.
#   First run (as root):  curl -fsSL https://raw.githubusercontent.com/thenish444/ansaridanish-tools/main/deploy/setup.sh | bash
# It installs Docker, adds swap, creates /opt/tools/.env with fresh random secrets (once), starts everything,
# and adds a cron job that pulls new images and config every 10 minutes.
set -euo pipefail
DIR=/opt/tools
RAW=https://raw.githubusercontent.com/thenish444/ansaridanish-tools/main/deploy
mkdir -p "$DIR/data/portal" "$DIR/data/studio" "$DIR/data/feed"
cd "$DIR"

if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi

if ! swapon --show | grep -q /swapfile; then
  fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

caddy_changed=0
for f in docker-compose.yml Caddyfile setup.sh; do
  if curl -fsSL "$RAW/$f" -o "$f.new"; then
    if ! cmp -s "$f.new" "$f"; then mv "$f.new" "$f"; [ "$f" = Caddyfile ] && caddy_changed=1; else rm -f "$f.new"; fi
  fi
done
chmod +x setup.sh

if [ ! -f .env ]; then
  umask 077
  cat > .env <<ENV
# Created by setup.sh on $(date -u +%F). Keep this file private; it holds the server's secrets.
PORTAL_URL=https://tools.ansaridanish.com
TOOLS_DOMAIN=tools.ansaridanish.com
COOKIE_DOMAIN=tools.ansaridanish.com
ACME_EMAIL=hi@ansaridanish.com
ENTRA_CLIENT_ID=99adaf93-76b9-4d12-93dd-08ae6dc0b47a
ENTRA_AUTHORITY=https://ansaridanishid.ciamlogin.com/2545e011-8f6f-4394-ac8b-0e96d4d1774f
ADMIN_EMAILS=hi@ansaridanish.com,thenish444@gmail.com
AUTO_APPROVE_EMAILS=
USER_QUOTA_MB=1024
RETENTION_DAYS=7
SESSION_SECRET=$(openssl rand -hex 32)
MASTER_KEY=$(openssl rand -hex 32)
INTERNAL_TOKEN=$(openssl rand -hex 32)
PROXY_SECRET=$(openssl rand -hex 32)
# Optional: email admins when someone signs up (Resend).
RESEND_API_KEY=
MAIL_FROM=
ENV
fi

if [ ! -f /etc/cron.d/tools-update ]; then
  echo "*/10 * * * * root $DIR/setup.sh >> /var/log/tools-update.log 2>&1" > /etc/cron.d/tools-update
fi

# The app containers run as uid 1001.
chown -R 1001:1001 data

# Until every image is published, pull or start can fail; cron retries every 10 minutes.
docker compose pull -q || echo "tools: some images are not available yet"
docker compose up -d --remove-orphans || echo "tools: not all services started yet; will retry"
[ "$caddy_changed" = 1 ] && docker compose restart caddy || true
docker image prune -f >/dev/null

echo "tools: up to date $(date -u +%FT%TZ)"
