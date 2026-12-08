# Tiến trình — Cờ Tỷ Phú Đòn Bẩy

Ghi lại ngày **2026-12-08**. Đọc file này là nối lại được việc ngay.

---

## 1. Đây là cái gì

Cờ tỷ phú 40 ô, bàn cờ **3D**, nhưng trọng tâm không phải may rủi xúc xắc mà là
**quản lý dòng tiền**: mỗi lần thiếu tiền phải chọn giữa **vay / bán / thế chấp /
hoãn nợ**, mỗi cách một giá khác nhau.

Hai bản:

| Bản | Ở đâu | Dùng để |
|---|---|---|
| **Online** | `public/index.html` + `server.js` | Chơi với bạn bè qua link |
| **Một mình** | `src/ty-phu-don-bay.html` | Chơi với bot; cũng là **bản gốc** |

`public/index.html` **được sinh ra** từ bản gốc bằng `src/mkclient.py` — nó chỉ
thay tầng mạng. **Sửa game thì sửa `src/ty-phu-don-bay.html`**, rồi chạy lại
`python src/mkclient.py` (chạy từ thư mục `src/`).

Bản artifact trên claude.ai (chơi với bot, không cần server):
https://claude.ai/code/artifact/cd52e405-97f7-4173-9490-94638991202e

Trang đo quyền ghi db của artifact (đã bỏ, giữ để tham khảo):
https://claude.ai/code/artifact/4533e2e2-dd2a-44d8-bad0-3ffe458dad76

---

## 2. Chạy lại sau khi khởi động máy

```
cd C:\Users\congk\CNTT\Code\co-ty-phu-online
node server.js
```

Mở `http://localhost:3000`. Thử nhiều người: mở thêm tab ẩn danh.

Cho bạn bè khác nhà vào (đơn giản nhất, `cloudflared` đã cài sẵn):

```
cloudflared tunnel --url http://localhost:3000
```

Nó in ra địa chỉ `https://...trycloudflare.com` — gửi cho bạn bè.
**Địa chỉ đổi mỗi lần chạy lại.** Xem `README.md` cho cách Render (địa chỉ cố định).

---

## 3. Luật đã chốt (những con số quan trọng)

| Thông số | Giá trị |
|---|---|
| Người chơi | 2–8 |
| Tiền đầu game | 400$ |
| Lương qua Xuất Phát | 200$ |
| Thuế tài sản mỗi vòng | 2% giá đất đang giữ |
| Bán đất chủ động | 70% giá gốc |
| Bán gấp (đang bị siết) | 55% |
| Thế chấp | 50%, giải chấp 55% |
| Hạn mức vay | 50% × (đất chưa thế chấp + vốn công trình) |
| Gốc bắt buộc mỗi vòng | 20% dư nợ |
| Nợ người chơi | lãi ngân hàng + 5%, hoãn tối đa 2 vòng |
| Giới hạn vòng | **không có** (có nút *Chốt ván*) |

**Lãi suất theo hạng tín dụng** (đòn bẩy = tổng nợ ÷ tài sản thanh lý):
AAA <20% → 6% · A 20–40% → 9% · B 40–60% → 13% · C >60% → 18%.
Suy thoái +4%, tăng trưởng −2%.

**Luật xây** (đã qua 3 lần đổi, đây là bản cuối theo yêu cầu):
dừng vào **đúng ô đất của mình** thì được xây **1 công trình** ở đó.
Không cần đủ bộ màu, không cần xây đều. 4 nhà → biệt thự (tức phải dừng vào
cùng một ô **5 lần**). Bộ màu chỉ còn tác dụng ×2 tiền thuê khi ô chưa xây gì.

**Phá sản**: thanh lý hết rồi trả theo thứ tự ① Ngân hàng → ② Kẻ kết liễu →
③ Chủ nợ lớn đến bé. Đất người phá sản bị phá dỡ công trình và **đóng băng 1 vòng**.

---

## 4. Số liệu cân bằng (đo bằng mô phỏng, đừng đoán lại)

Chạy `node tools/matrix.mjs` để đo lại. Những gì đã biết:

**Nhiều người chơi làm kinh tế sống, đây là đòn bẩy mạnh nhất:**

| Số người | Ô có chủ /28 | Nhà | Phá sản/ván |
|---|---|---|---|
| 3 | 15,1 | 3,3 | 0,16 |
| 6 | 19,3 | 7,5 | 0,73 |
| 8 | **23,5** | **8,5** | **1,21** |

**Tăng tiền đầu game KHÔNG làm game căng hơn, mà nhạt đi** (nhiều đệm hơn):
400$ → 1200$ thì phá sản tụt từ 0,09 xuống 0,01/ván. Đừng tăng tiền để chữa nhạt.

**Luật xây là thứ chi phối mạnh nhất:**

| Luật xây | Nhà/ván | Thuê max | Phá sản/ván |
|---|---|---|---|
| 1 căn mỗi lần ghé (hiện tại) | 2,5 | 432$ | 0,09 |
| Xây tới trần mỗi lần ghé | 5,8 | 1140$ | **0,39** |
| Xây tự do mọi lúc | 13,1 | 1260$ | 1,35 (quá bạo) |

→ Nếu chơi 3–4 người thấy nhạt thì **nới thành "xây tới trần mỗi lần ghé"**
là điểm ngọt. Chơi 6–8 người thì không cần.

**Bỏ giới hạn vòng** làm trung vị ván lên 164 vòng (~500 lượt bấm) và
**~50% ván không bao giờ kết thúc** — đó là lý do có nút *Chốt ván*.

---

## 5. Quyết định kiến trúc và vì sao

- **Long-poll, không SSE, không WebSocket.** SSE pass 16/16 trên localhost nhưng
  **Cloudflare Tunnel đệm luồng lại** — kết nối mở được mà dữ liệu không bao giờ
  tới, kể cả sau khi gửi 2KB đệm đầu và đặt `x-accel-buffering: no`. Long-poll là
  request/response thường nên xuyên mọi proxy; đo qua đường hầm trễ **0,38s**.
- **Đồng bộ kiểu đẩy cả bàn cờ.** Ai đến lượt thì tính trọn lượt trên máy mình
  (dùng nguyên engine, kể cả các bảng chọn vay/bán/thế chấp) rồi đẩy state 2–6 KB.
  Giữ được toàn bộ engine đã test. Đổi lại là tin client.
- **Server kiểm đúng lượt** (403 nếu đi khi chưa tới lượt) — chặn kiểu gian lận dễ nhất.
- **Tầng mạng tách riêng** (`const NET = (() => {...})()`). Đổi sang Firebase hay
  WebSocket chỉ thay khối đó, phần game không biết.
- **Bàn cờ 3D có bảng màu riêng** (`--b-*`), **cố định không theo light/dark của
  trình duyệt**. Trước đó nó đọc token giao diện nên ở chế độ sáng thành bàn trắng
  trên nền trắng, mất hết chiều sâu.
- **Đường kẻ giữa các ô làm bằng hình học** (thu nhỏ mặt ô, để thân ô màu đen lộ ra),
  không vẽ vào texture — texture bị thu nhỏ ~5 lần trên màn hình nên nét mảnh sẽ nhoè.
- **8 màu quân không thể phân biệt hết dưới mù màu.** Đã chứng minh bằng tìm kiếm
  tối ưu OKLab: bộ tốt nhất đạt ΔE 19,2 cho mắt thường nhưng chỉ 1,0–2,4 dưới mù màu.
  Nên **kiểu dáng quân và nhãn tên mới là thứ nhận dạng chính**, màu chỉ là phụ.
- **Thẻ Cơ Hội/Khí Vận lật bằng `rotateX(π)` không phải `rotateY(π)`** — rotateY
  cũng lật đúng mặt nhưng kéo hướng chữ quay 180° (chữ lộn đầu).

---

## 6. Test — chạy trước khi sửa gì

```
cd tools && node build.cjs      # sinh sim.mjs từ src/ty-phu-don-bay.html
node ui.mjs                     # 8  — các bảng/modal của người chơi
node run.mjs                    # 240 ván mô phỏng, bắt lỗi runtime
node sim3d.cjs                  # 15 — tầng 3D, nạp three.js thật + DOM giả
node sim_net.cjs                # 14 — nhiều người, 2 client dùng chung db giả
cd .. && node test_srv.cjs      # 16 — server thật đang chạy
```

Toàn bộ hiện **xanh**. `build.cjs` phải chạy lại mỗi khi sửa file gốc.

**Bài học về test trong dự án này:** đã có **5 lần** test báo fail mà lỗi nằm ở
*test* chứ không ở code (trỏ sai file, tham chiếu state cũ sau `newGame`, đếm cộng
dồn cả vật đã xoá, không cập nhật `matrixWorld`, không hủy request đang treo).
Và **2 lần** script kiểm tra tự khẳng định lại giả định sai của chính nó (trục chữ
giữa bàn, quaternion lật thẻ). → Khi test fail, nghi test trước; và khi test pass
mà vẫn thấy lạ, kiểm lại công thức của test.

---

## 7. Việc còn treo

1. **Chưa ai thực sự chơi thử online.** Server pass 16/16 và long-poll xuyên đường
   hầm, nhưng chưa có hai người thật ngồi hai máy. Đây là việc đầu tiên nên làm.
2. **Chưa xem được bằng mắt.** Suốt dự án không có browser tools nên mọi thứ hình ảnh
   đều kiểm bằng toán và bằng số. Những thứ chỉ mắt thấy được: góc camera mặc định,
   cỡ chữ trên ô khi 8 người, nhà/biệt thự có đè chữ không.
3. **Trạng thái phòng giữ trong RAM** — server restart là mất ván. Muốn bền thì thêm
   file JSON hoặc SQLite.
4. **Chủ phòng thoát giữa ván** thì chưa có ai thay. Nên thêm: chuyển chủ phòng cho
   ghế kế tiếp, và nút bỏ lượt người mất kết nối.
5. **Bot không bao giờ thế chấp và không bán chủ động** (0 lần/ván). Heuristic của bot
   chỉ vay rồi bán gấp. Người chơi vẫn có đủ 4 cửa.
6. Nếu chơi 3–4 người thấy nhạt → nới luật xây (xem mục 4).

---

## 8. Cấu trúc file

```
co-ty-phu-online/
├─ server.js          server Node thuần, không thư viện ngoài
├─ package.json       chỉ có "start": "node server.js"
├─ test_srv.cjs       16 phép kiểm trên server thật
├─ README.md          hướng dẫn chạy + deploy + giao thức
├─ TIEN-TRINH.md      file này
├─ public/
│  └─ index.html      bản ONLINE (sinh ra, đừng sửa tay)
├─ src/
│  ├─ ty-phu-don-bay.html   BẢN GỐC — sửa game ở đây
│  ├─ mkclient.py           sinh public/index.html từ bản gốc
│  └─ kiem-tra-ket-noi.html trang đo quyền db của artifact (đã bỏ)
└─ tools/
   ├─ build.cjs       sinh sim.mjs để test logic
   ├─ run.mjs         240 ván mô phỏng
   ├─ ui.mjs          test các bảng của người chơi
   ├─ sim3d.cjs       test tầng 3D
   ├─ sim_net.cjs     test nhiều người
   ├─ matrix.mjs      đo cân bằng theo từng phương án luật
   ├─ vn.mjs          đo cân bằng theo số người chơi 2–8
   ├─ pickcolors.cjs  tìm bộ màu tối ưu bằng OKLab
   └─ three.min.js    three.js r128, cho sim3d/sim_net
```

---

## 9. Lịch sử đổi luật (để không quay lại vết cũ)

1. Ban đầu: xây cần **đủ bộ màu** → mô phỏng cho thấy gần như không ai xây nổi
   (0,3 lần/ván) vì **đã bỏ trade đất**, mà Monopoly thật gom bộ bằng trade.
2. Nới thành **đa số bộ** (2 ô, trần 3 nhà) → nhà lên 9,2/ván.
3. Thêm luật **phải dừng vào ô mới xây** (yêu cầu của chủ dự án) → nhà tụt về
   0,9/ván, phá sản 0,01 — hệ thống tín dụng thành đồ trang trí.
4. **Bỏ điều kiện bộ màu** → nhà 2,5/ván. Bỏ theo luôn luật "xây đều" và "bán đều"
   vì chúng chỉ tồn tại để phục vụ điều kiện bộ màu.

Kết luận: thứ chi phối cân bằng mạnh nhất là **luật xây** và **số người chơi**,
không phải tiền đầu game.
