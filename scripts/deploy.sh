#!/usr/bin/env bash
# Redeploy app lên VPS.
# Gọi: APP_NAME=<tên-app> ENV=<prod|beta> [URL=https://host/] scripts/deploy.sh
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"

# Bọc trong hàm: git reset bên dưới có thể ghi đè chính file này khi bash đang đọc dở.
main() {
  cd "$APP_DIR"

  echo "==> Fetch $BRANCH ($ENV)"
  git fetch origin "$BRANCH"
  git reset --hard "origin/$BRANCH"

  echo "==> Install deps"
  pnpm install --frozen-lockfile

  # Build lại từ đầu: .output cũ có thể còn chunk của route đã xoá.
  echo "==> Clean .output"
  rm -rf .output

  echo "==> Typecheck (chặn deploy nếu fail)"
  pnpm typecheck

  echo "==> Build"
  pnpm build

  echo "==> PM2 startOrReload: $PM2_APP"
  pm2 startOrReload "$ECOSYSTEM" --only "$PM2_APP"
  pm2 save

  smoke_test
  log_history deploy
}

main "$@"
