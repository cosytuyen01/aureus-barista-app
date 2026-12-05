# SSL bằng Let's Encrypt

[Mục lục](README.md) · Quay lại: [Deploy lần đầu — bước 6](02-first-deploy.md#6-chọn-cách-cấp-ssl-rồi-hoàn-tất)

Chọn cách này khi chưa có chứng chỉ. Let's Encrypt cấp chứng chỉ miễn phí; Certbot cài chứng chỉ vào Nginx và thiết lập gia hạn tự động. Không cần làm thêm [cách dùng chứng chỉ công ty](ssl-company.md).

## 1. Kiểm tra điều kiện

- Domain đã trỏ đúng VPS; A/AAAA không còn trỏ về máy khác.
- Cổng 80 và 443 được mở ở UFW lẫn firewall nhà cung cấp.
- Nginx đã có site HTTP với đúng `server_name` theo [bước 5](02-first-deploy.md#5-tạo-nginx-http-trước-khi-cấp-ssl).

```bash
sudo nginx -t
curl -fI http://app.example.com/
```

HTTP phải truy cập được từ bên ngoài VPS. Không tạo sẵn block `listen 443 ssl` thiếu chứng chỉ: Nginx sẽ không kiểm tra cấu hình thành công.

## 2. Cài Certbot

Mẫu dùng bản snap theo [hướng dẫn Certbot cho Nginx](https://certbot.eff.org/instructions?ws=nginx&os=snap). Trên VPS mới:

```bash
sudo apt install -y snapd
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/local/bin/certbot
certbot --version
```

Nếu đã có Certbot, kiểm tra `command -v certbot` và cách cài hiện tại trước; không cài chồng bản apt và snap. Lệnh tạo symlink chỉ cần khi `/usr/local/bin/certbot` chưa tồn tại.

## 3. Cấp chứng chỉ và bật HTTPS

```bash
sudo certbot --nginx --redirect -d app.example.com
sudo certbot --nginx --redirect -d beta.example.com
```

Nhập email nhận thông báo, chấp nhận điều khoản. Certbot sẽ thêm chứng chỉ và redirect HTTP → HTTPS cho từng site. Hai lệnh tách riêng để mỗi domain có chứng chỉ riêng.

Các file chứng chỉ được quản lý tại:

```text
/etc/letsencrypt/live/<domain>/fullchain.pem
/etc/letsencrypt/live/<domain>/privkey.pem
```

Giữ nguyên các đường dẫn Certbot tạo trong Nginx; không copy file sang chỗ khác vì lần gia hạn sau có thể không được áp dụng.

## 4. Kiểm tra và gia hạn

```bash
sudo nginx -t
sudo systemctl reload nginx
curl -fI https://app.example.com/
curl -fI https://beta.example.com/
sudo certbot certificates
sudo certbot renew --dry-run
systemctl list-timers --all | grep -i certbot
```

`curl` phải thành công **không dùng `-k`**. `renew --dry-run` phải thành công; kiểm tra timer gia hạn đã được cài và đang hoạt động. Khi thêm domain hoặc đổi DNS/firewall, chạy lại kiểm tra gia hạn.

Nếu cấp chứng chỉ thất bại, kiểm tra DNS, khả năng truy cập cổng 80 từ Internet, `server_name` và `/var/log/letsencrypt/letsencrypt.log`. Cách này dùng plugin Nginx, không cần dừng Nginx để chạy standalone.

Xong SSL: quay lại [checklist sau deploy](04-operations.md#1-kiểm-sau-deploy), rồi [GitHub Actions](03-github-actions.md).
