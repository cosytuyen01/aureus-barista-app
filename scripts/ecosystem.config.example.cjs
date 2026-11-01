// Mẫu PM2 cho app TanStack Start (Nitro, Node server). File thật nằm ngoài repo
// (mặc định /var/www/ecosystem.config.cjs, xem scripts/lib.sh); chép mẫu này
// sang đó rồi điền giá trị. Giữ đúng PORT cũ để cấu hình Nginx không đổi.
module.exports = {
  apps: [
    {
      name: "<APP_NAME>", // trùng PM2_APP trong scripts/lib.sh (beta: "<APP_NAME>-beta")
      cwd: "/var/www/<APP_NAME>",
      script: ".output/server/index.mjs",
      // Nitro không tự đọc .env lúc chạy (khác `next start`): nạp biến server
      // (JWT_SECRET, API_PROXY_TARGET, …) từ file .env trong cwd.
      node_args: "--env-file=.env",
      exec_mode: "fork",
      instances: 1,
      env: {
        NODE_ENV: "production",
        PORT: "<PORT như hiện tại>",
        HOST: "127.0.0.1",
        // Biến server (API_PROXY_TARGET, JWT_SECRET, REFRESH_TOKEN_MAX_AGE_DAYS,
        // DEV_SECRET) đọc từ .env qua node_args ở trên, hoặc đặt thẳng ở đây.
        // Biến VITE_* được nhúng lúc `pnpm build`, không đọc lúc chạy.
      },
    },
  ],
}
