# Cờ Tỷ Phú Đòn Bẩy — chơi online

Không dùng thư viện ngoài. Chỉ cần Node 18+.

## Chạy trên máy mình

```
node server.js
```

Mở `http://localhost:3000`. Muốn thử nhiều người thì mở thêm tab ẩn danh —
mỗi tab là một người chơi khác nhau.

Chơi với người cùng WiFi (cùng nhà): xem IP máy bằng `ipconfig`,
rồi họ mở `http://192.168.1.x:3000`.

## Deploy để chơi khác mạng (khác nhà)

### Render (miễn phí, không cần thẻ)

1. Đẩy thư mục này lên một repo GitHub
2. Vào https://render.com, đăng nhập bằng GitHub
3. **New** → **Web Service** → chọn repo
4. Điền:
   - Runtime: **Node**
   - Build Command: *(để trống)*
   - Start Command: `node server.js`
   - Instance Type: **Free**
5. **Create Web Service**

Xong, bạn có địa chỉ kiểu `https://co-ty-phu.onrender.com` — **không phải mua tên miền**.
Gửi link đó cho bạn bè, ai ở đâu cũng vào được.

**Lưu ý gói Free:** server tự ngủ sau ~15 phút không ai dùng. Người đầu tiên mở
link phải chờ **30–60 giây** để nó thức. Sau đó chơi bình thường.
Mẹo: trước khi hẹn nhau chơi, mở link trước một phút.

### Chỗ khác

Code là Node thuần nên chạy được ở bất cứ đâu nhận `PORT` từ biến môi trường:
Railway, Fly.io, Koyeb, hoặc VPS. Chỉ cần `node server.js`.

## Phòng chơi

Mở trang là tự sinh mã phòng 4 ký tự và ghi vào URL (`?room=ABCD`).
Gửi **nguyên cái link đó** cho bạn bè để vào đúng phòng.
Mỗi mã là một bàn cờ riêng, nhiều nhóm chơi song song không ảnh hưởng nhau.

## Giao thức

- `GET  /api/events?room=X` — SSE, server đẩy trạng thái phòng xuống
- `POST /api/join`   — vào ghế (tên, màu, kiểu quân)
- `POST /api/leave`  — rời ghế
- `POST /api/start`  — chủ phòng bắt đầu ván
- `POST /api/state`  — đẩy bàn cờ sau một lượt (server kiểm đúng lượt mới nhận)
- `POST /api/lobby`  — chủ phòng mở ván mới

Không dùng WebSocket: game đánh theo lượt nên tần suất tin thấp, mà
`EventSource` lại tự kết nối lại khi mạng rớt.

## Giới hạn đã biết

- Trạng thái phòng giữ trong RAM. Server khởi động lại là mất ván đang chơi.
- Mỗi lượt do máy người chơi tính rồi đẩy lên; server chỉ kiểm **đúng lượt**,
  không kiểm từng nước. Chơi với bạn bè thì đủ.
