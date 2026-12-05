# SSL bằng chứng chỉ công ty cấp

[Mục lục](README.md) · Quay lại: [Deploy lần đầu — bước 6](02-first-deploy.md#6-chọn-cách-cấp-ssl-rồi-hoàn-tất)

Chọn cách này khi công ty/CA đã cấp chứng chỉ. Cần **leaf certificate** (chứng chỉ domain), **intermediate CA** (chuỗi ký) và **private key**, hoặc file `.pfx/.p12` chứa chúng. Không cần chạy [Certbot](ssl-letsencrypt.md) cho domain này.

## 1. Nhận và kiểm tra bộ chứng chỉ

Upload bộ chứng chỉ vào thư mục tạm riêng của user `deploy`, không đưa vào repo:

```bash
mkdir -m 700 ~/aureus-barista-cert-upload
```

Từ máy dev:

```bash
scp <CERT_FILE> <KEY_OR_PFX_FILE> deploy@<VPS_IP>:~/aureus-barista-cert-upload/
```

Upload cả các intermediate CA được cung cấp. Tên file bên dưới là ví dụ; đổi theo file thực tế. Nếu đã có PEM và private key, đi thẳng bước 3. Nếu chỉ có PFX/P12, làm bước 2.

## 2. Trích xuất từ PFX/P12

Trên VPS:

```bash
cd ~/aureus-barista-cert-upload
umask 077
openssl pkcs12 -in certificate.pfx -clcerts -nokeys -out leaf.pem
openssl pkcs12 -in certificate.pfx -nocerts -nodes -out privkey.pem
openssl pkcs12 -in certificate.pfx -cacerts -nokeys -out ca-bundle.pem
```

OpenSSL hỏi mật khẩu PFX ở terminal; không truyền mật khẩu vào lệnh. Nếu OpenSSL 3 báo thuật toán cũ như RC2 không được hỗ trợ, thêm `-legacy` vào các lệnh trên.

`-clcerts` chỉ lấy leaf, không lấy intermediate. `ca-bundle.pem` có thể chứa root hoặc sai thứ tự; không nối nguyên bundle khi chưa kiểm tra từng chứng chỉ. Nếu thiếu intermediate, yêu cầu đơn vị cấp gửi bổ sung.

## 3. Kiểm tra domain, hạn dùng, key và ráp chain

```bash
openssl x509 -in leaf.pem -noout -subject -issuer -dates -ext subjectAltName
openssl x509 -in intermediate-1.pem -noout -subject -issuer
openssl x509 -in intermediate-2.pem -noout -subject -issuer
```

Chỉ chạy lệnh cho những intermediate thực sự có. `subjectAltName` phải chứa domain đang dùng. Wildcard `*.example.com` khớp `app.example.com`, không tự khớp `example.com` hoặc `x.app.example.com`; domain gốc cần SAN riêng.

Đối chiếu public key của leaf và private key, hai SHA256 phải giống nhau:

```bash
openssl x509 -in leaf.pem -pubkey -noout | openssl pkey -pubin -outform DER | openssl dgst -sha256
openssl pkey -in privkey.pem -pubout -outform DER | openssl dgst -sha256
```

Ráp `fullchain.pem` theo thứ tự **leaf → intermediate ký leaf → intermediate tiếp theo**. Khớp `issuer` của cert trước với `subject` của cert sau; không đoán theo số trong tên file. Không cần gửi root CA:

```bash
cat leaf.pem intermediate-1.pem intermediate-2.pem > fullchain.pem
```

Ví dụ trên có hai intermediate; nếu CA chỉ cấp một, bỏ `intermediate-2.pem` khỏi lệnh. Nginx yêu cầu leaf đứng đầu chain. Tham khảo [Nginx — SSL certificate chains và private key](https://nginx.org/en/docs/http/configuring_https_servers.html).

## 4. Đưa chứng chỉ vào thư mục hệ thống

```bash
sudo install -d -m 700 /etc/ssl/aureus-barista
sudo install -m 644 fullchain.pem /etc/ssl/aureus-barista/fullchain.pem
sudo install -m 600 privkey.pem /etc/ssl/aureus-barista/privkey.pem
```

Trong cài đặt Nginx Ubuntu thông thường, master process chạy bằng root và đọc private key; worker không cần được cấp quyền đọc trực tiếp. Giữ private key `root:root`, quyền `600`, không dùng `chmod 644`. Nếu hạ tầng chạy master bằng user khác, cấp quyền đọc giới hạn cho đúng user đó.

Nếu đang thay chứng chỉ cũ, lưu bản sao chứng chỉ, key và cấu hình Nginx trong thư mục chỉ root đọc được trước khi ghi đè, để có thể khôi phục khi kiểm tra thất bại.

## 5. Cấu hình Nginx HTTPS

Mở `/etc/nginx/sites-available/aureus-barista.conf`, thay block HTTP cũ bằng:

```nginx
server {
    listen 80;
    server_name app.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name app.example.com;
    ssl_certificate /etc/ssl/aureus-barista/fullchain.pem;
    ssl_certificate_key /etc/ssl/aureus-barista/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Lặp lại cho site beta: thay domain bằng `beta.example.com`, cổng bằng `3006`. Nếu chứng chỉ cover cả hai domain thì dùng chung đường dẫn; nếu khác chứng chỉ, tạo thư mục chứng chỉ riêng và sửa hai đường dẫn tương ứng.

```bash
sudo nginx -t
sudo systemctl reload nginx
sudo systemctl status nginx --no-pager
```

Chỉ reload khi `nginx -t` thành công. Không cần restart toàn bộ Nginx cho một lần thay chứng chỉ bình thường.

## 6. Kiểm chứng và theo dõi gia hạn

```bash
curl -fI https://app.example.com/
curl -fI https://beta.example.com/
openssl s_client -connect app.example.com:443 -servername app.example.com -showcerts -verify_return_error </dev/null
openssl x509 -in /etc/ssl/aureus-barista/fullchain.pem -noout -enddate
```

`curl` phải thành công không dùng `-k`; kết quả OpenSSL cần có `Verify return code: 0 (ok)`. Browser có thể tự bổ sung intermediate còn thiếu, vì vậy chỉ mở web được chưa đủ chứng minh chain đúng.

Chứng chỉ công ty không được Certbot tự gia hạn. Ghi ngày hết hạn và người phụ trách, đặt nhắc trước ít nhất 30 ngày. Khi được cấp lại, làm lại bước 3–6. Sau khi kiểm tra thành công, xoá đúng các file tạm đã upload/trích xuất trong `~/aureus-barista-cert-upload/`; giữ bản gốc theo quy trình quản lý chứng chỉ của công ty.

Xong SSL: quay lại [checklist sau deploy](04-operations.md#1-kiểm-sau-deploy), rồi [GitHub Actions](03-github-actions.md).
