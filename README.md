# Cờ Tỷ Phú — chơi online

Server Node thuần, **không phụ thuộc thư viện nào**. Không cần `npm install`.
Chỉ cần Node 18+.

---

## Chơi ngay — một mình với bot

### Không cài gì hết

Bấm đúp **`src/ty-phu-don-bay.html`** là chơi với bot ngay trong trình duyệt —
không cần Node, không cần server. Chỉ cần có mạng, vì thư viện 3D `three.js`
lấy từ CDN. Đổi lại: bản này **không có nhạc nền** (không có server để đọc thư
mục nhạc) và nút *Với bạn* không chạy.

### Có server (thêm nhạc nền, và chơi được với bạn bè)

Cần **Node 18+**. Chưa có thì `winget install OpenJS.NodeJS.LTS`, rồi **đóng
PowerShell và mở lại** — đây là chỗ hay vấp nhất: cài xong mà dùng cửa sổ cũ
thì vẫn báo `node is not recognized`, vì `PATH` chỉ cập nhật ở cửa sổ mới.
Kiểm bằng `node -v`.

```
node server.js
```

Mở `http://localhost:3000`, bấm **Một mình** là chơi với bot ngay. Không cần
`npm install`, không cần tài khoản, không cần mạng — chỉ cần Node 18+.

Hoặc **bấm đúp `CHOI-CO-TY-PHU.bat`** (Windows): nó bật server, mở đường hầm,
in ra link và chép sẵn vào clipboard. Đóng cửa sổ là tắt sạch.

Không muốn chạy server thì mở thẳng `src/ty-phu-don-bay.html` bằng trình duyệt
cũng chơi với bot được — nhưng bản đó **không có nhạc nền** (không có server để
đọc thư mục nhạc) và nút *Với bạn* không chạy.

---

## Bước 1 — chạy server (chơi với bạn bè)

```
node server.js
```

Mở `http://localhost:3000`. Thử nhiều người bằng cách mở thêm **tab ẩn danh** —
mỗi tab là một người chơi khác.

Mở trang là tự sinh mã phòng 4 ký tự vào URL (`?room=ABCD`).
Bấm **Chép link** trong sảnh chờ rồi gửi cho bạn bè.

---

## Bước 2 — cho bạn bè vào được

### Cách A: cùng WiFi (cùng nhà) — không cần gì thêm

Xem IP máy bằng `ipconfig`, bạn bè mở `http://192.168.1.x:3000`.

### Cách B: khác nhà — Cloudflare Tunnel (đơn giản nhất)

Không cần GitHub, không cần tài khoản, không cần deploy, không ngủ.

```
winget install Cloudflare.cloudflared
cloudflared tunnel --url http://localhost:3000
```

Nó in ra một địa chỉ kiểu `https://abc-def-ghi.trycloudflare.com`.
Gửi địa chỉ đó cho bạn bè — ai ở đâu, mạng nào cũng vào được. Có HTTPS sẵn.

**Đổi lại:** chỉ sống khi máy bạn bật và lệnh `cloudflared` còn chạy, và
mỗi lần chạy lại thì địa chỉ đổi. Phù hợp để hẹn nhau chơi một buổi.

### Cách C: khác nhà, địa chỉ cố định — Render (miễn phí)

1. Đẩy thư mục này lên một repo GitHub
2. Vào https://render.com, đăng nhập bằng GitHub
3. **New** → **Web Service** → chọn repo
4. Runtime **Node** · Build Command **để trống** · Start Command `node server.js`
   · Instance Type **Free**
5. **Create Web Service**

Được địa chỉ cố định kiểu `https://co-ty-phu.onrender.com`.
**Không phải mua tên miền** — tên miền con là miễn phí.

**Đổi lại:** gói Free **ngủ sau ~15 phút** không ai dùng; người đầu tiên mở
link phải chờ **30–60 giây** cho nó thức. Mẹo: mở link trước khi hẹn nhau một phút.

### Chỗ khác

Code là Node thuần, chạy được ở bất cứ đâu nhận `PORT` từ biến môi trường:
Railway, Fly.io, Koyeb, VPS. Chỉ cần `node server.js`.

---

## Giao thức

| Route | Việc |
|---|---|
| `GET /api/room?room=X&since=N` | long-poll: trả ngay nếu có gì mới, không thì treo 25s |
| `POST /api/join` | vào ghế (tên, màu, kiểu quân) |
| `POST /api/leave` | rời ghế |
| `POST /api/start` | chủ phòng bắt đầu ván |
| `POST /api/state` | đẩy bàn cờ sau một lượt |
| `POST /api/lobby` | chủ phòng mở ván mới |

**Vì sao long-poll mà không phải SSE hay WebSocket?**
Lúc đầu dùng SSE, nhưng đo thực tế thì **Cloudflare Tunnel đệm luồng SSE lại** —
kết nối mở được (HTTP 200, content-type đúng) mà dữ liệu không bao giờ tới, kể cả
sau khi đã gửi 2KB đệm đầu và đặt `x-accel-buffering: no`. Long-poll là
request/response thường nên **không proxy nào đệm được**. Đo qua đường hầm:
cập nhật tới sau **0,38 giây** — game đánh theo lượt thì không cần hơn.

WebSocket cũng chạy được nhưng phải tự viết logic kết nối lại, và thêm thư viện.

---

## Server kiểm gì

- **Đúng lượt**: ai đẩy bàn cờ lên mà chưa đến lượt thì bị trả `403`
- **Chủ phòng**: chỉ người vào ghế đầu tiên mới bắt đầu ván / mở ván mới được
- **Vào ghế**: ván đang chạy thì từ chối; trùng màu/kiểu thì tự đổi sang cái trống
- **Gói quá lớn**: trên 400 KB thì ngắt
- **Đường dẫn**: chặn `../` để không đọc được file ngoài `public/`

---

## Giới hạn đã biết

- Trạng thái phòng giữ trong **RAM**. Server khởi động lại là mất ván đang chơi.
- Mỗi lượt do **máy người chơi** tính rồi đẩy lên; server chỉ kiểm đúng lượt,
  không kiểm từng nước. Chơi với bạn bè thì đủ; muốn chống gian lận thật thì
  phải đưa cả engine lên server.
- Phòng không ai dùng 3 tiếng thì bị xoá.

---

## Test

```
node test_srv.cjs      # 16 phép kiểm trên server thật đang chạy
```
