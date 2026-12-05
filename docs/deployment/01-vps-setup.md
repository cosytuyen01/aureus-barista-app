# 1. Chuẩn bị VPS Ubuntu

[Mục lục](README.md) · Tiếp theo: [Deploy lần đầu](02-first-deploy.md)

Các lệnh dưới dành cho Ubuntu 22.04, dùng chung cho production và beta trên một VPS. Cần IP VPS, quyền sudo, domain và quyền đọc repo GitHub.

## 1. Tạo tài khoản triển khai

Trên VPS bằng tài khoản có quyền quản trị:

```bash
sudo adduser deploy
sudo usermod -aG sudo deploy
```

Trên máy dev, cài public key SSH của mình vào VPS:

```bash
ssh-copy-id deploy@<VPS_IP>
ssh deploy@<VPS_IP>
sudo -v
```

Chỉ sau khi đăng nhập bằng key thành công mới tắt đăng nhập bằng mật khẩu. Giữ phiên SSH quản trị hiện tại mở, sửa `/etc/ssh/sshd_config` và kiểm tra cả cấu hình ghi đè trong `/etc/ssh/sshd_config.d/`:

```text
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
```

```bash
sudo sshd -t
sudo sshd -T | rg 'permitrootlogin|passwordauthentication|kbdinteractiveauthentication|pubkeyauthentication'
sudo systemctl reload ssh
```

Nếu chưa cài `rg` thì dùng `grep -E` thay cho `rg`. Mở một terminal mới và thử SSH lại trước khi đóng phiên cũ.

## 2. Firewall và công cụ hệ thống

```bash
sudo apt update
sudo apt install -y ca-certificates curl git build-essential ufw fail2ban nginx openssl dnsutils ripgrep
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
sudo systemctl enable --now fail2ban nginx
```

Mẫu dùng SSH cổng 22. Nếu VPS dùng cổng SSH khác, mở đúng cổng đó **trước** khi bật UFW. Firewall của nhà cung cấp VPS cũng phải cho phép SSH, HTTP và HTTPS.

## 3. Node 24, pnpm và PM2

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x -o /tmp/aureus-barista-nodesource.sh
# Đọc script cài đặt trước khi chạy bằng sudo.
sudo bash /tmp/aureus-barista-nodesource.sh
sudo apt install -y nodejs
sudo npm install -g pnpm@10.30.3 pm2
node --version
pnpm --version
pm2 --version
```

Kết quả cần có: Node `v24.x`, pnpm `10.30.3`. Chạy các lệnh `pm2` bằng user `deploy`, không dùng `sudo pm2` để tránh tạo hai daemon khác nhau.

## 4. Cho VPS đọc repo private

Hướng dẫn này dùng **fine-grained PAT qua HTTPS**. Trên GitHub: Settings cá nhân → Developer settings → Personal access tokens → Fine-grained tokens. Chọn owner/organization và đúng repo, cấp quyền **Contents: Read-only**, đặt hạn sử dụng. Nếu organization yêu cầu phê duyệt, chờ phê duyệt trước khi clone.

Trên VPS, đăng nhập bằng user `deploy`:

```bash
touch ~/.netrc
chmod 600 ~/.netrc
nano ~/.netrc
```

Thêm mục sau bằng editor; không đặt token trực tiếp trong lệnh shell hoặc URL clone:

```text
machine github.com
login <GITHUB_USERNAME>
password <FINE_GRAINED_PAT>
```

Giữ các mục đã có nếu VPS đang dùng file này cho dịch vụ khác. Kiểm tra quyền đọc repo:

```bash
git ls-remote https://github.com/<OWNER>/<REPO>.git HEAD
```

Kết quả phải có SHA, không báo 401/403. PAT này để **VPS đọc GitHub**; key của GitHub Actions để **CI SSH vào VPS** sẽ tạo riêng ở [bước 4](03-github-actions.md).

Nguồn: [GitHub — quản lý PAT](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

## 5. Chuẩn bị DNS

Tại nơi quản lý DNS, tạo A record cho `app.example.com` và `beta.example.com` trỏ về IPv4 VPS. Chỉ đặt AAAA nếu VPS thực sự phục vụ được IPv6.

```bash
dig +short A app.example.com
dig +short A beta.example.com
dig +short AAAA app.example.com
dig +short AAAA beta.example.com
```

Chờ DNS trả đúng IP rồi sang [deploy lần đầu](02-first-deploy.md).
