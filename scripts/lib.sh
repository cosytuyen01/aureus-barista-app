# shellcheck shell=bash
# Cấu hình môi trường và hàm dùng chung cho deploy.sh / rollback.sh.
# Gọi: APP_NAME=<tên-app> ENV=<prod|beta> [URL=https://host/] scripts/deploy.sh
#
# Mọi giá trị theo dự án đến từ biến môi trường (workflow truyền từ GitHub
# vars/secrets). `APP_NAME` bắt buộc: thiếu thì dừng, không đoán — nếu không,
# một clone template có thể deploy nhầm vào thư mục dự án trước.
ENV="${ENV:?Set ENV=prod|beta}"
APP_NAME="${APP_NAME:?Set APP_NAME (tên thư mục và process PM2)}"

case "$ENV" in
  prod)
    APP_DIR="${APP_DIR:-/var/www/$APP_NAME}"
    BRANCH="${BRANCH:-main}"
    PM2_APP="${PM2_APP:-$APP_NAME}"
    DEFAULT_URL="${PROD_URL:-}"
    ;;
  beta)
    APP_DIR="${APP_DIR:-/var/www/$APP_NAME-beta}"
    BRANCH="${BRANCH:-staging}"
    PM2_APP="${PM2_APP:-$APP_NAME-beta}"
    DEFAULT_URL="${BETA_URL:-}"
    ;;
  *)
    echo "ENV phải là: prod|beta"
    exit 1
    ;;
esac

URL="${URL:-$DEFAULT_URL}"
: "${URL:?Set URL, PROD_URL hoặc BETA_URL để smoke test sau deploy}"
ECOSYSTEM="${ECOSYSTEM:-/var/www/ecosystem.config.cjs}"
HISTORY_LOG="${HISTORY_LOG:-$HOME/deploy-history.log}"  # /var/www thường không ghi được bởi user thường

smoke_test() {
  echo "==> Smoke test: $URL"
  local i
  for i in 1 2 3 4 5 6; do
    curl -sf --max-time 10 "$URL" > /dev/null && return 0
    sleep 3
  done
  echo "❌ Health check failed ($ENV): $URL"
  return 1
}

log_history() { # $1 = deploy | rollback
  echo "$(date '+%F %T') $1  $ENV  $(git rev-parse --short HEAD)  $(git rev-parse HEAD)" \
    | tee -a "$HISTORY_LOG" || true
}
