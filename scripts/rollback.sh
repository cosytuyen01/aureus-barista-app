#!/usr/bin/env bash
# Rollback app về 1 commit cũ.
# Gọi: APP_NAME=<tên-app> ENV=<prod|beta> scripts/rollback.sh <sha>   (tìm sha trong $HISTORY_LOG)
# Không hoàn tác migration DB.
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"

main() {
  local sha="${1:?Usage: APP_NAME=<tên-app> ENV=<prod|beta> scripts/rollback.sh <commit-sha>}"
  cd "$APP_DIR"

  echo "==> Rollback $ENV về $sha"
  git reset --hard "$sha"

  echo "==> Install deps (đúng lockfile tại $sha)"
  pnpm install --frozen-lockfile

  # Build lại từ đầu: .output cũ có thể còn chunk của route đã xoá.
  echo "==> Clean .output"
  rm -rf .output

  echo "==> Build"
  pnpm build

  echo "==> PM2 startOrReload: $PM2_APP"
  pm2 startOrReload "$ECOSYSTEM" --only "$PM2_APP"
  pm2 save

  smoke_test
  log_history rollback
}

main "$@"
