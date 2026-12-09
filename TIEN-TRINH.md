# Tiến trình — Cờ Tỷ Phú

> Tên game là **Cờ Tỷ Phú**. Mọi chữ "đòn bẩy" còn lại trong game là **thuật ngữ
> tài chính** (tỷ lệ đòn bẩy, hạng tín dụng), không phải tên — đừng đổi.
> Tên file `src/ty-phu-don-bay.html` giữ nguyên vì `mkclient.py` và cả 4 harness
> đều trỏ vào đó.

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
`python mkclient.py` (chạy từ **trong** thư mục `src/`).

> Đã sửa một lỗi âm thầm ở đây: `mkclient.py` từng ghi ra `srv/public/index.html`
> (thư mục không tồn tại) nên `public/index.html` thật không bao giờ đổi, mà cũng
> không báo lỗi gì. Giờ ghi đúng `../public/index.html`.

Muốn **chỉnh giao diện** thì mở thẳng bản gốc bằng `file://` rồi Ctrl+R — một
bước, khỏi sinh lại. Đổi lại là nút *Với bạn* ở bản đó không chạy (tầng `NET` của
bản gốc viết cho artifact, mở từ ổ đĩa thì trả `"noenv"`). Chốt xong giao diện mới
chạy `mkclient.py` để đẩy sang bản online.

Bản artifact trên claude.ai (chơi với bot, không cần server):
https://claude.ai/code/artifact/cd52e405-97f7-4173-9490-94638991202e

Trang đo quyền ghi db của artifact (đã bỏ, giữ để tham khảo):
https://claude.ai/code/artifact/4533e2e2-dd2a-44d8-bad0-3ffe458dad76

---

## 2. Chạy lại sau khi khởi động máy

**Hai tiến trình, chạy đúng thứ tự này** — server trước, đường hầm sau. Chạy
ngược thì đường hầm trỏ vào chỗ trống.

```
cd C:\Users\congk\CNTT\Code\co-ty-phu-online
node server.js
```

Mở `http://localhost:3000`. Thử nhiều người: mở thêm tab ẩn danh.

Cho bạn bè khác nhà vào (`cloudflared` đã cài sẵn), mở **cửa sổ thứ hai**:

```
cloudflared tunnel --url http://localhost:3000
```

Nó in ra địa chỉ `https://...trycloudflare.com` — gửi cho bạn bè.
**Địa chỉ đổi mỗi lần chạy lại.** Xem `README.md` cho cách Render (địa chỉ cố định).

**Phải giữ CẢ HAI cửa sổ mở** suốt buổi chơi. Tắt `cloudflared` thì link chết;
tắt server thì link còn mà mở ra lỗi.

**Lỗi `EADDRINUSE: address already in use :::3000`** nghĩa là server đã chạy
rồi, không phải hỏng. Kiểm và xử:

```
netstat -ano | findstr :3000     ← có dòng LISTENING là đang chạy
taskkill /PID <số PID> /F        ← chỉ khi muốn khởi động lại
```

**Khi nào cần khởi động lại server:** chỉ khi sửa `server.js`. Sửa game thì chạy
`mkclient.py` rồi F5 là đủ — server đọc file từ ổ đĩa mỗi request.

**Trình duyệt hay giữ bản cũ.** Ván đang chơi dở không tự nạp lại code; sửa xong
mà thấy "vẫn bị" thì **Ctrl+Shift+R** hoặc mở link mới. Đã mất một lượt đi tìm
lỗi không có thật vì chuyện này.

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
| Giới hạn vòng | **chọn được** lúc bắt đầu: 40 / 60 / 80 / 100 / 150, hoặc không giới hạn. Vẫn còn nút *Chốt ván* để dừng tay |

**Ra tù** (2 cục): 6 đôi như cũ, **cộng thêm "1 với 6"** → 8/36 ≈ 22% thay vì
6/36 ≈ 17%. Nhưng 1-với-6 **chỉ cho ra tù, không cho tung tiếp** — cho tung tiếp
thì chuỗi tăng 1/3 và kéo theo cả luật "ra đôi 3 lần liên tiếp thì vào tù", tức
đổi cân bằng chứ không chỉ đổi luật nhà tù. Hai cờ `again` và `raTu` **phải tách
nhau**, trước đây dùng chung một cờ.

**Lãi suất theo hạng tín dụng** (đòn bẩy = tổng nợ ÷ tài sản thanh lý):
AAA <20% → 6% · A 20–40% → 9% · B 40–60% → 13% · C >60% → 18%.
Suy thoái +4%, tăng trưởng −2%.

**Tung tiếp khi ra đôi**: người thật thì **dừng lại**, giữ pha `roll` để tự bấm
xúc xắc tung tiếp — kịp xây/bán ở ô vừa dừng trước khi đi tiếp. Số lần đã tung
tiếp nằm trong `S.chain` (không phải biến cục bộ) nên vào lại `takeTurn()` vẫn
đếm đúng luật 3 lần thì vào tù. Bot không có ai bấm nên vẫn chạy liền trong một
lần gọi.

**Luật xây** (đã qua 3 lần đổi, đây là bản cuối theo yêu cầu):
dừng vào **đúng ô đất của mình** thì được xây **1 công trình** ở đó.
Không cần đủ bộ màu, không cần xây đều. 4 nhà → biệt thự (tức phải dừng vào
cùng một ô **5 lần**). Bộ màu chỉ còn tác dụng ×2 tiền thuê khi ô chưa xây gì.

**Bộ thẻ**: **19 Cơ Hội + 20 Khí Vận** = 16 lá chuẩn Monopoly mỗi bộ, cộng 3 lá
riêng của game. Monopoly gốc có **16 + 16 = 32 lá** (không phải 20).

Đã đi qua ba vòng mới chốt, đừng lặp lại:
1. 10 lá mỗi bộ (bản đầu, tự nghĩ).
2. Thử 16 lá theo **ảnh bộ thẻ bản Việt Nam** chủ dự án gửi (file `.webp` trong
   thư mục dự án) → bị chê nhạt, và bản đó có **chế lại** so với gốc.
3. Chốt: dùng **bộ chuẩn Monopoly**, cộng lại 3 lá riêng của game.

**Ba lá riêng của game** (không có trong bộ chuẩn) — giữ vì chúng là thứ duy
nhất trong bộ thẻ chạm vào hệ thống **dư nợ / đòn bẩy**, thứ làm nên game này;
bỏ đi thì bộ thẻ thành bộ Monopoly thường:
*Tái cấp vốn — xóa 15% dư nợ* và *Lãi phạt — dư nợ +10%* (Cơ Hội), *Phí bảo trì
2% giá trị đất đang giữ* (Khí Vận).

**Ánh xạ ô** theo vị trí trong bàn cờ gốc: Boardwalk → TP.HCM (39) ·
Illinois Ave → Huế (24) · St. Charles Place → Thái Nguyên (11) ·
Reading Railroad → Ga Hà Nội (5). "Hotel" của bản gốc = **biệt thự** ở đây
(`houses === 5`).

**Giữ nguyên số tiền của bản gốc** vì giá đất bàn cờ này cũng đúng số gốc
(60$ … 400$); chỉ tiền đầu game khác (400$ thay vì 1500$) nên các khoản phạt
nặng tay hơn — đó là chủ ý.

Hai cơ chế thẻ cần thêm vào `land()`/`moveTo()` qua tham số `opt`:
`rentMult` (lá "đến ga gần nhất" trả gấp đôi) và `util10` (lá "đến công ty gần
nhất" trả 10 lần số xúc xắc, bất kể chủ giữ 1 hay 2 ô). Lá công ty dùng **số
xúc xắc của lần tung vừa rồi** chứ không tung lại như luật gốc.

**Bộ chuẩn có ĐÚNG HAI lá "đến ga gần nhất" giống hệt nhau**, và "Về Xuất Phát",
"Thẻ ra tù", "Vào tù" có ở **cả hai bộ**. **Đừng viết test kiểm trùng nội dung**
— đã viết một lần và nó đỏ oan.

**Thêm 4 lá phạt** vì bộ Khí Vận gốc nghiêng hẳn về cho tiền. Đo bằng cách chạy
từng lá trên cùng một thế cờ: Khí Vận **10 lá cho / 5 lá lấy**, còn Cơ Hội đã
nghiêng về phạt sẵn (5 cho / 10 lấy). Nên dồn 3 lá phạt vào Khí Vận, 1 vào Cơ
Hội → Khí Vận còn **10 cho / 8 lấy**, tổng tiền ra-vào gần cân (813$ / 817$).

Bốn lá ấy đánh vào đúng ba thứ game này quan tâm, không phạt một số cố định như
nhau cho mọi người: **ôm nhiều đất** (5$ mỗi ô), **ôm nhiều tiền mặt** (10% tiền
mặt), **vay nhiều** (phạt nặng hơn khi đang có dư nợ; siết tín dụng đòi 10% dư nợ).

Bộ thẻ giờ **19 Cơ Hội + 20 Khí Vận**. Phá sản 0,08/ván.

**Người chơi phá sản thì lượt phải TỰ sang người kế.** `endTurnPhase()` trước
đây chỉ tự sang lượt khi `p.bot`; người thật phá sản thì pha thành `"acted"` và
chờ bấm *Kết thúc lượt* — mà `myMove()` chặn người đã chết nên nút đó khoá, còn
người khác chưa tới lượt nên cũng không bấm hộ được. **Cả ván đứng im vĩnh
viễn.** Chủ dự án gặp khi chơi online thật.

`run.mjs` 240 ván không bắt được vì nó gọi `setBot()` cho **toàn bộ** người
chơi, mà bot thì luôn đi nhánh tự sang lượt. Phép kiểm cho nó nằm ở `ui.mjs`:
cho cả ba đều là **người thật** (cũng để `nextTurn()` không hẹn giờ lượt bot
chạy lén sau khi test xong), ép một người trắng tay dừng vào ô có biệt thự của
người khác. `demand()` có đường phá sản ngay ở bước 1 khi tài sản thanh lý
không đủ, nên không bảng nào mở ra chờ bấm.

**Đấu giá đất thế chấp**: thế chấp rồi không giải trong hạn thì đất bị mang ra
đấu giá.

| | |
|---|---|
| Đơn vị "vòng" | **mọi người còn sống đều qua Xuất Phát thêm một lần** — không phải `S.round` |
| Hạn | **2 vòng** cho đất trống, **+1 vòng mỗi công trình** (`2 + houses`) |
| Giá sàn | **đất thế chấp** 55% giá gốc (đúng tiền giải chấp, ngân hàng thu đủ) · **đất sạch** 70% (bằng giá bán chủ động) · cộng 50% vốn mỗi công trình |
| Thể thức | **tăng dần**: đi vòng quanh bàn, ai muốn thì nâng ít nhất 5$, ai bỏ là ra khỏi phiên luôn; dừng khi một vòng không ai nâng |
| Mở phiên | đầu lượt của chủ đất, trước khi tung xúc xắc. **Chỉ hỏi "giải chấp hay thả"** khi bị ÉP (đang thế chấp + quá hạn) — chủ tự đưa ra thì vào thẳng phiên, và đất sạch thì chẳng có gì để giải chấp |
| Không ai ra giá | giữ nguyên, đặt lại bộ đếm, chờ thêm một hạn nữa |
| **Tiền về đâu** | bị **ÉP** (quá hạn) → **ngân hàng thu trọn**, chủ mất trắng · chủ **TỰ** đưa ra → **tiền vào túi chủ** |

**Đất ĐANG THẾ CHẤP chỉ còn nút *Giải chấp*.** Không cho bán (thu 0$, chỉ gây
rối) và **không cho tự đưa ra đấu giá** — chỗ sau là một **lỗ hổng tiền** chứ
không chỉ là rối giao diện: luật "tự nguyện thì tiền vào túi chủ" sẽ cho chủ bỏ
túi trọn giá bán trong khi đã cầm 50% giá đất lúc thế chấp, còn ngân hàng không
được trả lại đồng nào. Đã bịt ở cả hai tầng — ẩn nút, **và** trong `aucSettle()`
chủ chỉ nhận phần dư sau khi trừ tiền giải chấp. Đất thế chấp vẫn ra đấu giá
được, nhưng theo đường **bị ép** vì quá hạn, và khi đó ngân hàng thu trọn.

**Đấu giá là lựa chọn NGANG HÀNG với Bán và Thế chấp**, không phải việc phải
thế chấp trước mới làm được: nút *Đấu giá từ …* đứng cùng hàng với *Bán* và
*Thế chấp* cho mọi ô mình giữ. Đất sạch lấy sàn bằng giá bán chủ động (70%) nên
đấu giá **không bao giờ tệ hơn bán**, mà còn cửa ăn thêm nếu có người tranh.
Bấm nút là **đóng bảng quản lý rồi mở phiên NGAY**, không hẹn sang lượt sau.
Thứ tự `closeModal()` trước rồi mới `auction()` là bắt buộc: mở bảng đấu giá đè
lên bảng quản lý đang mở là xoá nút của bảng cũ và treo lời hứa nó đang chờ —
đúng lỗi "bấm ra ngoài rồi đứng hình". `S.busy` khoá mọi bảng khác trong lúc
phiên chạy. Việc đếm vòng chỉ còn dành cho đất thế chấp quá hạn.

Chủ đã nhận 50% giá đất lúc thế chấp, nên để quá hạn là mất nốt phần còn lại —
đó là cái giá của việc không giải chấp đúng hẹn, và là lý do nút *Đưa ra đấu giá*
(tự nguyện) đáng dùng.

**Phiên đấu giá là MÁY TRẠNG THÁI nằm trong `S.auc`**, không phải một vòng lặp
`await` trên một máy. Lý do: phiên cần ý kiến của **cả bàn**, mà mỗi người ngồi
một máy — muốn người ở xa ra giá thì trạng thái phiên phải đi theo đường đẩy
state như mọi thứ khác.

| Vai | Ai | Làm gì |
|---|---|---|
| **Trọng tài** | máy đang chạy lượt | mở phiên, tính nước cho bot, hỏi chính mình, **đứng chờ** khi tới lượt người ở xa, và **chốt sổ** |
| **Người ra giá** | máy của người đang tới lượt ra giá | nhận state → bảng ra giá bật lên → bấm xong **tự đẩy state** |

Chốt sổ **luôn ở trọng tài**, để tiền chỉ tính một lần ở một chỗ.

**Đang điều phối phiên thì KHÔNG được thay cả `S`.** `takeTurn()` giữ biến `p`
trỏ tới một object trong `S.players`. Trước khi có đấu giá thì không sao: trong
lượt của ai, **không ai khác được đẩy state**, nên `S` không bị thay giữa chừng.
Đấu giá phá vỡ điều đó — người ở xa đẩy nước ra giá, `applyRoom()` thay nguyên
cả `S`, và `p` thành **object mồ côi** thuộc state đã vứt. Quân vẫn chạy (hoạt
ảnh dùng `p`) nhưng vị trí ghi vào chỗ không ai đọc: **quân về lại ô cũ, vòng
sau xuất phát từ ô cũ**. Chủ dự án gặp ngay khi chơi thật.

Giải: cờ `aucDriver`, lúc bật thì `applyRoom()` chỉ nhận **`auc` và `log`** từ
state người khác — đó cũng là hai thứ duy nhất họ được phép đổi trong lượt của
mình. Phép kiểm trong `sim_net.cjs` dựng đúng triệu chứng: giữ tham chiếu cũ,
cho người ở xa ra giá, rồi **dời quân qua tham chiếu đó** và soi xem state có
đổi theo không.

**Server phải nới luật đẩy** (`mayPush`): cho cả người tới lượt **ĐI** lẫn người
tới lượt **RA GIÁ**. Giữ cả hai chứ không thay thế — trọng tài cần quyền đẩy để
xử lý người ở xa **không trả lời** (quá 60s thì tính là bỏ qua). Lưu ý `mayPush`
xét theo state **đang lưu trên server**, không phải gói đang gửi — viết test dễ
nhầm chỗ này.

**Còn một chỗ hở:** `doMortgage()` chặn thế chấp khi đã có nhà, nên phần "+1 vòng
mỗi công trình" và phần giá sàn cộng vốn công trình chưa dùng tới. Viết sẵn cho
đúng luật, nới ra là chạy.

**`run.mjs` không phủ được luật này**: bot không bao giờ thế chấp (0,0 lần/ván),
nên 240 ván không chạy qua một dòng nào. Phép kiểm nằm ở ba chỗ: `ui.mjs` gọi
thẳng `auction()` với bot làm người ra giá; `sim_net.cjs` dựng đúng luồng hai
máy (A mở phiên và chờ, B nhận state rồi bấm ra giá, A chốt sổ); `test_srv.cjs`
kiểm luật đẩy mới trên server thật.

Viết test cho phiên nhiều máy có **hai cái bẫy đã mắc**: (a) ván đang có bot thì
bot nâng giá, người thật bị hỏi **lần thứ hai** mà test chỉ bấm một lần → treo;
cho bot trắng tay là xong. (b) `mayPush` xét state **đang lưu**, nên muốn kiểm
"người ngoài cuộc bị chặn" phải dựng state mà người kia nắm **cả hai** vai.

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
**~50% ván không bao giờ kết thúc** — đó là lý do có nút *Chốt ván*, và sau này
là ô **chọn số vòng** ở sảnh chờ (chơi với bot thì chọn trên thanh).

**Chọn bao nhiêu vòng thì hợp?** Đo trên 150 ván 3 người: người dẫn đầu ở vòng
10 chỉ giữ được tới cuối **45%** số ván (đoán mò là 33%), vòng 20 được 53%, vòng
30 được 56%, **vòng 40 được 65%**, vòng 60 được 66% rồi gần như đứng yên. Tức
**dưới 40 vòng là ăn nhau bằng xúc xắc, trên 60 thì dài thêm mà không chính xác
hơn**. Mốc gợi ý trong sảnh chờ lấy từ số này.

---

## 5. Quyết định kiến trúc và vì sao

- **Long-poll, không SSE, không WebSocket.** SSE pass 16/16 trên localhost nhưng
  **Cloudflare Tunnel đệm luồng lại** — kết nối mở được mà dữ liệu không bao giờ
  tới, kể cả sau khi gửi 2KB đệm đầu và đặt `x-accel-buffering: no`. Long-poll là
  request/response thường nên xuyên mọi proxy; đo qua đường hầm trễ **0,38s**.
- **Đồng bộ kiểu đẩy cả bàn cờ.** Ai đến lượt thì tính trọn lượt trên máy mình
  (dùng nguyên engine, kể cả các bảng chọn vay/bán/thế chấp) rồi đẩy state 2–6 KB.
  Giữ được toàn bộ engine đã test. Đổi lại là tin client.
- **Bảng đang CHỜ QUYẾT ĐỊNH không được để bảng khác ghi đè.** Bảng mua đất
  (và huy động vốn) mở kiểu `"aside"`: nền trong suốt và `pointer-events:none`
  để còn xoay/soi được bàn cờ phía sau — nên **bấm ra ngoài xuyên thẳng xuống
  các nút bên dưới**. Bấm trúng *Quản lý tài sản* là `openModal()` ghi đè
  `innerHTML`, xoá sạch nút *Mua / Vay rồi mua / Bỏ qua*, và lời hứa mà
  `offerBuy()` đang chờ **không ai giải được nữa**: `S.busy` kẹt `true` vĩnh
  viễn, cả giao diện khoá. Lượt chưa xong nên chưa đẩy state → F5 là quay về
  trước lượt và **tung lại được**, tức đi thêm một lần.

  Chặn bằng `if(S.busy) return;` ở đầu `openManage()`, `openRules()`,
  `newMatch()`, `setDice()` và ô đổi số người, cộng `btnManage.disabled`.
  `S.busy` chỉ đúng trên **máy đang tính lượt** (`applyRoom()` ép `false`), nên
  máy khác vẫn mở bảng thoải mái — giữ nguyên yêu cầu "mở lúc nào cũng được".

  Lỗi này do chính thay đổi "Quản lý tài sản mở lúc nào cũng được" mở đường:
  trước đó nút ấy khoá ngoài lượt nên không bấm xuyên qua được.
- **Hai chế độ dùng chung một biến `S`, nên mọi nút đổi ván phải hỏi `MODE`.**
  `newGame()` dựng ván chơi-với-bot **ngay trên state đang dùng chung**. Ba nút
  gọi nó mà không hỏi chế độ — *Game mới*, *Chơi lại* ở bảng kết thúc, và ô chọn
  *Số người chơi* — nên giữa ván online, chủ phòng bấm là tự biến thành
  "Bạn + 2 bot" còn người khác **mất hẳn khỏi bàn**; máy họ vẫn giữ ván cũ nên
  trông vẫn bình thường, càng khó thấy là lỗi gì. Giờ cả ba đi qua `newMatch()`:
  local thì `newGame()` như cũ, online thì `backToLobby()` — cả phòng về sảnh,
  chọn lại ghế, chủ phòng bấm Bắt đầu.

  `backToLobby()` **đã có từ đầu nhưng không ai gọi** — code chết, và server đã
  có sẵn `/api/lobby` chỉ nhận của chủ phòng (`r.seats[0].cid`), `test_srv.cjs`
  cũng đã phủ. Tức bản online **chưa từng có đường nào mở ván mới**.

  Đã khoá luôn trong ván online: ô *Số người chơi* (số người theo ghế), nút
  *1 cục / 2 cục* (chốt lúc bắt đầu ván, đổi giữa ván là lệch state), và *Game
  mới* với người không phải chủ phòng. Khoá hẳn chứ đừng để bấm rồi vỡ state.
- **Ván online có thể thêm bot.** Chủ phòng chọn số bot ở sảnh chờ; `matchRoster()`
  ghép danh sách **người thật trước, bot sau**, bot lấy màu và kiểu quân còn trống.

  Thứ tự đó **bắt buộc**, không tuỳ tiện: `myId` lấy theo chỉ số ghế, và server
  chỉ nhận lệnh đẩy của người giữ ghế `snap.cur`. Bot xếp sau nên chỉ số của nó
  **vượt mảng ghế**, `mayPush` gặp ghế không tồn tại thì cho qua — nhờ vậy máy
  đang chạy lượt bot đẩy được mà **không phải sửa server**. Xen bot vào giữa là
  vỡ cả hai thứ.

  Ai chạy lượt bot: `nextTurn()` chỉ hẹn giờ `takeTurn()` trên máy **vừa đi
  xong**, nên luôn có đúng một máy đánh hộ bot, không có chuyện hai máy cùng
  đẩy. Hệ quả: máy đó rớt mạng giữa chừng thì bot đứng — cùng họ với việc treo
  số 4.

  Vẫn cần **ít nhất 2 người thật** để bắt đầu, vì server giữ luật
  `seats.length >= 2`. Muốn chơi một mình với bot thì dùng chế độ *Với bot*.
- **Thứ tự lượt bốc ngẫu nhiên lúc bắt đầu ván**, không theo ai vào phòng
  trước. Nhưng **không được xáo mảng `players`**: `myId` lấy theo chỉ số ghế và
  server chỉ nhận lệnh đẩy của người giữ ghế `snap.cur`. Nên giữ nguyên thứ tự
  ghế, thêm bảng riêng — `S.order` là dãy id đã xáo, `S.oi` là vị trí trong dãy;
  `nextTurn()` đi theo dãy đó và tăng số vòng khi `oi` quay về 0. Đổi này làm
  **đỏ hai phép kiểm cũ** vốn ngầm giả định "ai vào trước thì đi trước" — đã
  sửa để hỏi `S.cur` thay vì đoán.
- **Màu quân lấy theo MÀU ĐÃ CHỌN, không theo số ghế.** Bốn chỗ trong tầng 3D
  từng dùng `TH.p[p.id]` / `TH.p[pr.own]`; ai chọn màu khác mặc định thì quân cờ
  và nhãn chủ đất ra một màu, còn bảng xếp hạng với sảnh chờ (đều dùng `p.cv`)
  ra màu khác. Chơi 4 người là lộ ngay. Giờ có `colOf(p)` đọc từ `p.cv`.
- **Dáng quân nằm trong MỘT bảng chung `PAWN`**, dùng cho cả khối 3D lẫn hình
  chọn quân ở sảnh chờ: `pawnSvg()` lấy chính đường biên ấy, đi lên mép phải rồi
  xuống mép trái lấy đối xứng, ra **bóng cắt ngang** đúng bằng quân trên bàn.
  Sảnh chờ trước đây hiện ▮▲●■ chẳng liên quan gì tới quân thật. `SHAPE_NAMES`
  cũng lấy từ bảng này — tên cũ ("Trụ", "Nón", "Cầu"…) đã lạc hậu từ lúc đổi
  sang dáng tiện gỗ mà không ai để ý.
- **Server kiểm đúng lượt** (403 nếu đi khi chưa tới lượt) — chặn kiểu gian lận dễ nhất.
  Hệ quả: **không được cho đổi state ngoài lượt**. Bảng *Quản lý tài sản* vì thế
  mở lúc nào cũng được (xem đất, nợ, hạn mức) nhưng mọi nút vay/bán/thế chấp/xây
  đều khoá ngoài lượt — xem `myMove()`. Cho bấm thì người chơi thấy đổi trên máy
  mình rồi bị state kế tiếp ghi đè mất, tệ hơn là không cho bấm.
- **Máy khác phải thấy quân ĐI, không phải hiện ra ở ô mới.** Hai lỗi cùng gây ra
  chuyện này, chủ dự án phát hiện khi chơi thật qua cloudflared:
  1. `applyRoom()` gọi `B3.rebuildPawns()` **mỗi lần nhận state** — xoá mesh cũ
     dựng mesh mới ngay tại ô mới, nên không còn gì để chạy hoạt ảnh. Giờ
     `rebuildPawns()` tự bỏ qua khi chữ ký danh sách người chơi không đổi; chỉ
     `rebuildPawns(true)` (đổi theme) mới dựng lại vô điều kiện.
  2. State chỉ được đẩy lúc hết lượt, nên máy khác thấy muộn. Giờ `step()` đẩy
     **ngay khi quân bắt đầu đi**.
  Thêm vào đó `sync()` giờ so ô đang vẽ (`shown`) với ô trong state: khác nhau thì
  **tự chạy hoạt ảnh** (`walkTo` → `hop` nếu ≤12 ô, `glide` nếu xa hơn) thay vì đặt
  thẳng. Nhờ vậy máy nào cũng thấy quân đi mà **không cần đổi giao thức**.
- **`[hidden]` không thắng được `display` của tác giả.** Style của tác giả luôn
  thắng style trình duyệt, nên **bất cứ** rule đặt `display` cho một phần tử
  bật/tắt bằng `hidden` là làm nó không ẩn được nữa. Đã mắc **3 lần**:
  `.scrim` (có rule riêng từ trước), `#logwin` (nút X bấm như không), và
  `#cardbar` + `.die` — thanh thẻ Cơ Hội/Khí Vận **hiện ngay từ lúc tải trang**
  kèm cả nút "Xong", còn ô xúc xắc thứ hai **không bao giờ ẩn** ở chế độ 1 cục.
  Đã chặn cả lớp lỗi này bằng một dòng `[hidden]{display:none!important}` ở đầu
  CSS — đừng thay bằng rule riêng cho từng phần tử nữa.
- **Tầng mạng tách riêng** (`const NET = (() => {...})()`). Đổi sang Firebase hay
  WebSocket chỉ thay khối đó, phần game không biết.
- **Bàn cờ 3D có bảng màu riêng** (`--b-*`), **cố định không theo light/dark của
  trình duyệt**. Trước đó nó đọc token giao diện nên ở chế độ sáng thành bàn trắng
  trên nền trắng, mất hết chiều sâu.
- **Mặt ô: hướng ảnh so với hướng bàn cờ.** Mặt ô là `PlaneGeometry` quay −90°
  quanh X trong nhóm quay `rotY`. Với ô 0 (`rotY=0`): **cạnh phải của ảnh là +x
  thế giới**, còn **đỉnh ảnh là cạnh TRONG** (hướng về giữa bàn). Quân đi từ ô 0
  sang ô 1 theo chiều **−x**, nên mũi tên ô Xuất Phát phải là `←`, không phải `→`
  — đã vẽ ngược suốt từ đầu, chủ dự án bắt được bằng mắt. `sim3d.cjs` giờ **suy
  chiều này từ hình học** (thuộc tính `uv` + `matrixWorld` của mặt ô) rồi so với
  `tilePose(1) − tilePose(0)`, nên không ai phải suy lại trong đầu nữa. Đã thử
  đổi về `→` để chắc test bắt được: nó đỏ đúng chỗ.
- **Tên chủ ô vẽ thẳng lên mặt ô**, dải màu người đó ở cạnh NGOÀI, đọc như tờ sở
  hữu. Màu chữ trên dải tự chọn đen/trắng theo độ sáng của màu quân (`inkOn`):
  màu quân ở chế độ tối sáng hơn hẳn chế độ sáng nên không thể cố định một màu.
  Khoá dựng lại texture phải tính **cả tên** chủ, không chỉ chỉ số chủ.
- **Đường kẻ giữa các ô làm bằng hình học** (thu nhỏ mặt ô, để thân ô màu đen lộ ra),
  không vẽ vào texture — texture bị thu nhỏ ~5 lần trên màn hình nên nét mảnh sẽ nhoè.
- **Thân quân dựng bằng `LatheGeometry`** — xoay một đường biên quanh trục
  đứng, đúng cách tiện gỗ ra quân cờ thật, nên có cổ thắt, vành, bầu. Trước đó
  mỗi quân chỉ là MỘT khối cơ bản (trụ, nón, cầu, hộp…). Tám đường biên khác
  hẳn nhau: chốt · tháp (có răng cưa) · giám mục · vương miện (có gai) · bình ·
  con quay · hải đăng · chuông.

  Ràng buộc đã chốt thành phép kiểm trong `sim3d.cjs`: **đáy ở y = .10** (mặt
  đế), **cao ≤ .88** (nhãn tên treo ở 1.12), **bán kính ≤ .28** (8 quân phải
  cùng lọt một ô rộng 1.8). Hiện 500–1080 tam giác mỗi quân, tổng ~5.700 — nhẹ.

  **Đo quân phải đo trong hệ toạ độ RIÊNG của nó.** `Box3.expandByObject` dùng
  `matrixWorld` nên cộng luôn vị trí quân đang đứng trên bàn (tới ±10.7), số ra
  vô nghĩa — đo lần đầu ra bán kính 19 trong khi cả bàn rộng 21.4. Phải lấy
  `boundingBox` của hình học rồi nhân `mesh.matrix`.

  Muốn chi tiết hơn nữa mà **không cần file 3D**: `ExtrudeGeometry` (đùn hình
  phẳng, bo cạnh — hợp ô tô, mũ, thuyền) và `TubeGeometry` (ống theo đường
  cong — tay cầm, quai). Dùng file `.glb` thì chất lượng cao nhất nhưng mất
  vòng sửa bằng `file://` (GLTFLoader tải bằng fetch, Chrome chặn trên
  `file://`) và phải sửa lại các harness vì model nạp bất đồng bộ.
- **8 màu quân không thể phân biệt hết dưới mù màu.** Đã chứng minh bằng tìm kiếm
  tối ưu OKLab: bộ tốt nhất đạt ΔE 19,2 cho mắt thường nhưng chỉ 1,0–2,4 dưới mù màu.
  Nên **kiểu dáng quân và nhãn tên mới là thứ nhận dạng chính**, màu chỉ là phụ.
- **Camera có ĐIỂM NHÌN dời được** (`cv.tx, cv.tz`), không còn `lookAt(0,0,0)`
  cứng. Trước đó zoom là lao thẳng vào tâm bàn, không soi được góc nào khác.
  Có cụm 4 nút chữ thập ở góc dưới-phải, và bàn phím: **mũi tên / WASD** dời,
  **Q/E** xoay, **+/−** zoom, **0** về mặc định. Bỏ qua khi con trỏ đang ở ô
  nhập liệu, không thì gõ tên trong sảnh chờ là bàn cờ chạy loạn.

  Dời **theo hướng màn hình**, không theo trục thế giới: "phải" luôn là phải
  trên màn hình dù bàn cờ xoay hướng nào. Hướng phải trên mặt bàn là
  `(cos th, 0, −sin th)`, hướng ra xa là `(−sin th, 0, −cos th)`. Bước dời tỉ
  lệ với `cv.r` nên zoom gần thì dời chậm lại. Điểm nhìn kẹp trong ±11.

  **Chiều lên/xuống dễ gán ngược — đã mắc.** Camera nhìn chếch xuống từ phía
  `+Z` nên phần bàn cờ ở XA hơn (`−Z`) hiện ở phía TRÊN màn hình; muốn nhìn lên
  thì dời điểm nhìn RA XA, tức `dy = +1`. Lần đầu gán `dy = −1`, bấm xuống thì
  bàn chạy lên.

  Hai lớp phép kiểm trong `sim3d.cjs`, cần cả hai:
  1. *Dời theo màn hình, không theo trục thế giới* — dời phải, xoay 90°, dời
     phải lần nữa, hai vector phải vuông góc. **Không đọc công thức trong
     nguồn.** Nhưng phép này **không bắt được lỗi lật trên/dưới**, vì hai hướng
     ngược nhau vẫn vuông góc với trái/phải — và lỗi đó đã lọt qua thật.
  2. *Chiều trên màn hình* — chiếu một điểm ở nửa XA của bàn ra toạ độ màn
     hình, bấm "lên" thì điểm đó phải TỤT XUỐNG gần tâm. Gọi thẳng `onclick`
     của nút nên kiểm cả dây nối, không chỉ hàm `pan()`.
- **Bảng cân đối / công nợ / xếp hạng nằm trong cửa sổ nổi "Bảng theo dõi"**,
  cùng cơ chế với cửa sổ nhật ký: kéo thanh tiêu đề để dời, **kéo góc dưới-phải
  để co giãn**. Trước đó chúng là một cột cố định dán cứng bên phải bàn cờ.
  Một chỗ quản lý chung cho cả hai cửa sổ (`WIN`, `winPlace`, `winShow`,
  `winBind`). **Vị trí và cỡ giữ trong `WIN`, đừng đọc ngược từ DOM** — đọc
  ngược thì mỗi lần kẹp lại trôi đi một chút.

  Tay nắm co giãn ở **hai cạnh bên, cạnh dưới và góc dưới-phải**, mỗi cái khai
  báo cạnh nó kéo bằng `data-dx`/`data-dy`. Chỉ có mỗi góc là không đủ: "Bảng
  theo dõi" mặc định nằm sát mép phải màn hình nên kéo góc không ra, phải kéo
  **cạnh trái** — mà kéo cạnh trái thì vừa đổi bề ngang vừa dời `x` sao cho
  cạnh phải đứng yên.
- **Cùng một chuỗi chạy vào cả chỗ nhận HTML lẫn chỗ chỉ nhận chữ thuần.**
  Nội dung thẻ Cơ Hội / Khí Vận mang `<strong>` để in đậm trong **nhật ký**
  (nơi đó nhận HTML), nhưng chuỗi ấy còn chạy tới **ba** chỗ chỉ nhận chữ
  thuần: thanh thông báo, dòng chữ lúc đang cầm thẻ, và **mặt lá thẻ 3D vẽ
  bằng canvas**. Người chơi đọc thấy nguyên cái `<strong>10 lần</strong>`.
  Giải bằng `plain()` — lột thẻ và đổi thực thể — gọi ở đúng ba chỗ đó.

  **Lột chứ đừng đổ thẳng bằng `innerHTML`:** thông báo đi qua mạng từ máy
  khác, đổ HTML sống vào trang là mở cửa cho mã lạ. State vẫn giữ chuỗi gốc
  còn thẻ; lột là việc của lúc VẼ.

  Phép kiểm hai tầng: `ui.mjs` ép `plain()` không để sót dấu ngoặc nào trong cả
  35 lá (và ép phải còn ít nhất 3 lá thật sự dùng in đậm, không thì phép kiểm
  thành vô dụng); `sim_net.cjs` đẩy một thông báo CÓ thẻ qua mạng rồi ép thanh
  dưới ở máy kia hiện chữ đã lột.
- **Thanh dưới bàn cờ làm hai việc.** Lúc chính mình đang rút thẻ thì nó là
  bảng thẻ; còn lại nó là bảng **thông báo ai vừa bốc trúng gì**, đọc từ
  `S.notice` nên **máy nào cũng thấy** (trước đó nội dung thẻ chỉ hiện trên máy
  người bốc, máy khác phải tự mò trong nhật ký). Cờ `cardBusy` phân định hai
  việc đó. Bot không đi qua `promptDraw`/`waitCard` nên `cardBusy` không bật và
  thông báo hiện ngay.
- **"Đến lượt ai" là bảng nổi chính GIỮA-TRÊN sân khấu**, cùng kiểu với thanh
  thẻ ở giữa-dưới, kèm chấm màu quân. Trước đó chữ này hiện ở ba chỗ cùng lúc
  (góc phải bảng cân đối, chip góc trái bàn cờ, ô đầu dải trên) — đã gộp hết
  về một chỗ.
- **Số xúc xắc chọn ở SẢNH CHỜ, chủ phòng chốt.** Ván đang chạy thì đổi là lệch
  state giữa các máy, nên ô chọn *Số người chơi* và *1 cục / 2 cục* **ẩn hẳn**
  trong ván online thay vì hiện ra mà bấm không được. Chế độ chơi với bot không
  có sảnh nên vẫn giữ hai ô đó trên thanh.
- **Quân cờ đi theo nhịp CỐ ĐỊNH 250ms mỗi ô**, không co lại theo số ô. Trước là
  `185 - steps*9` nên tung càng lớn càng phóng nhanh, nhìn vèo vèo; giờ đi như
  đang đếm 1-2-3-4-5. Tung 12 ô mất 3s — nếu thấy lâu thì giảm hằng số đó.
- **Bàn cờ chiếm trọn khung trình duyệt, mọi bảng nổi lên trên.** `.wrap` là
  flex cột cao `100dvh`, chỉ `#stage` được giãn; `body` không cuộn. Cột bảng bên
  phải và thanh hành động là lớp nổi đè lên bàn cờ, không còn chia ô với nó.
  Nhật ký sổ sách thành **cửa sổ nổi mặc định đóng** (nút *Sổ sách*, kéo tiêu đề
  để dời) — nhật ký là thứ tra lại chứ không phải thứ nhìn liên tục.
- **Xúc xắc 3D: mô phỏng TRƯỚC trong bộ nhớ, rồi mới in số lên mặt.** `roll3d()`
  chạy trọn cú tung không vẽ gì, ghi lại quỹ đạo từng khung, biết viên dừng ở mặt
  nào — rồi mới chọn thứ tự in số sao cho mặt đang ngửa mang đúng con số
  `rollDice()` đã chốt, cuối cùng phát lại quỹ đạo đã ghi. Nhờ vậy **không phải
  xoay viên lần nào**. Quỹ đạo ghi sẵn còn làm tốc độ không phụ thuộc màn hình
  60/144Hz.

  **Ba lần làm sai trước đó, đừng lặp lại:**
  1. *Cho lăn tự do rồi lật về mặt đáp án ở cuối* — mặt cần ngửa có thể là mặt đối
     diện nên cú lật tới 180°, nhìn thấy rõ viên dừng một mặt rồi quay sang mặt
     khác. Đây là lỗi chủ dự án bắt được bằng mắt.
  2. *Thiếu momen đổ sấp* — viên dừng khi còn tựa trên cạnh (trung vị lệch 12,6°).
     Con xúc xắc thật đổ sấp nhờ momen từ phản lực; phải thêm vào, trục `n × Y`
     với `n` là pháp tuyến mặt gần thẳng đứng nhất. Hệ số tính theo vật lý
     `α = τ/I = 1.5·g/h`, **đừng đoán** — đoán 95 thì lệch 2,6°, tính ra ~685 thì
     lệch 0,96°.
  3. *Tiêu chí "đã nằm sấp" tính theo đỉnh thấp nhất* — viên nằm sấp có bốn đỉnh
     dưới bằng nhau, công thức chọn một góc nên điều kiện **không bao giờ đúng**,
     mô phỏng luôn chạy hết số khung (1,72s cố định mọi cú tung). Tiêu chí đúng và
     rẻ hơn: `ex == DIE_H`, vì tổng |thành phần Y| của ba trục vuông góc bằng đúng
     1 chỉ khi một trục trùng Y.

  Còn một lỗi tiếp xúc tĩnh kinh điển: mỗi bước trọng lực cộng `v.y` thêm ≈ −1,2
  nên sàn dội lại ~0,5 và viên **nảy li ti mãi**, `|v|` không bao giờ xuống dưới
  ngưỡng nằm yên. Phải tắt độ nảy khi cú chạm quá nhẹ.

  Số đo hiện tại: lệch phải chỉnh ở cuối trung vị **0,96°** (max 1,2° — không mắt
  nào thấy), thời lượng **0,87s** người thật / 0,69s bot. Đo lại bằng
  `node sim_dice.cjs`, test ép độ chỉnh < 3°.

  **Vẫn giữ: con số do `rollDice()` quyết trước. Đừng đảo thành "mặt nào ngửa thì
  lấy làm kết quả"** — mỗi máy mô phỏng ra một số khác nên đồng bộ online vỡ và cả
  bộ test vỡ.

  **Máy khác cũng thấy viên LĂN**, không chỉ thấy kết quả hiện ra. State mang
  `S.rollNo` — số thứ tự cú tung; máy nào thấy số lớn hơn cái mình đã xem thì
  `syncDice()` chạy `roll3d()` thay vì đặt thẳng kết quả. `takeTurn()` đẩy state
  **trước** khi chờ hoạt ảnh nên hai bên lăn gần như cùng lúc.

  **Không cần đẩy kèm hạt giống ngẫu nhiên** để mọi máy ra y hệt quỹ đạo — từng
  nghĩ vậy và ghi vào việc treo, nhưng sai: mặt ngửa đã được quyết bằng cách
  **in số lên mặt** chứ không phải bằng vật lý, nên mỗi máy lăn một kiểu vẫn dừng
  đúng số. Rẻ hơn nhiều.
- **Không gọi `THREE` ở thân module, chỉ gọi trong hàm.** `ui.mjs`/`run.mjs` nạp
  `sim.mjs` mà **không** nạp three.js, nên một `const X=new THREE.Vector3()` ở
  thân module là nổ ngay lúc nạp. Đã mắc đúng lỗi này một lần.
- **Không còn nút "Tung xúc xắc": xúc xắc nằm sẵn trên bàn và chính nó là nút.**
  Số viên theo `S.dice`, mặt ngửa theo `S.lastRoll` — `syncDice()` giữ chúng khớp
  state, nên đổi số cục là đổi số viên, và máy KHÁC trong ván online cũng thấy đúng
  mặt của lần tung vừa rồi (họ không thấy viên lăn, nhưng kết quả trên bàn đúng).
  Viên nhấp nhô mời bấm khi tới lượt, giống chồng thẻ. `renderBar()` bật/tắt quyền
  bấm qua `B3.armDice()` — đúng chỗ trước đây đặt `btnRoll.disabled`, nên quyền
  theo lượt vẫn nằm một chỗ. Space/Enter cũng tung được, vì nút giờ nằm trong WebGL.
  Sau khi tung, viên nằm lại đúng chỗ nó lăn tới và đó là nút cho lượt sau.
- **Đóng thẻ Cơ Hội/Khí Vận bằng dấu × ngay trên góc lá thẻ**, không còn nút
  "Xong" ở thanh dưới. Dấu × là **mesh con thật** gắn vào thân thẻ chứ không vẽ
  vào texture: bắt tia trực tiếp lên nó nên khỏi phải suy hướng UV lúc xử lý
  chuột, và nó mờ dần cùng lá thẻ. Vị trí góc lấy từ **đỉnh có UV (1,1)** của mặt
  nội dung (`cornerUV11`) — với flipY mặc định thì đó là góc trên-phải của ảnh
  canvas — chứ không đoán dấu toạ độ. Esc/Enter cũng đóng được, vì nút bấm duy
  nhất giờ nằm trong WebGL. Nút "Xong" chỉ còn là **đường lui cho máy không chạy
  được WebGL**: lúc đó không có lá thẻ 3D nên cũng không có dấu × nào để bấm.

  **Hai cái bẫy đã mắc ở đây:**
  1. *Bọc vật liệu của dấu × trong mảng* (`[mat]`, để `dismissCard` spread được):
     `PlaneGeometry` **không có `groups`**, mà `Mesh.raycast` của three.js khi vật
     liệu là mảng thì chỉ lặp theo `groups` — rỗng thì **không bao giờ trúng tia**,
     bấm như không. Phải để vật liệu đơn, và sửa `dismissCard` chịu được cả hai.
  2. `dismissCard` gom vật liệu bằng `...o.material` — spread một Material đơn lẻ
     là nổ vì nó không iterable. Giờ bọc lại: `Array.isArray(m)?m:[m]`.
- **Thẻ Cơ Hội/Khí Vận lật bằng `rotateX(π)` không phải `rotateY(π)`** — rotateY
  cũng lật đúng mặt nhưng kéo hướng chữ quay 180° (chữ lộn đầu).

---

## 6. Test — chạy trước khi sửa gì

```
cd tools && node build.cjs      # sinh sim.mjs từ src/ty-phu-don-bay.html
node ui.mjs                     # 37 — các bảng/modal của người chơi
node run.mjs                    # 240 ván mô phỏng, bắt lỗi runtime
node sim3d.cjs                  # 28 — tầng 3D, nạp three.js thật + DOM giả
node sim_dice.cjs               # 19 — xúc xắc 3D, có đồng hồ ảo chạy
node sim_net.cjs                # 22 — nhiều người, 2 client dùng chung db giả
cd .. && node test_srv.cjs      # 18 — server thật đang chạy
```

Toàn bộ hiện **xanh** (37 + 240 ván + 28 + 19 + 22 + 18). `build.cjs` phải chạy
lại mỗi khi sửa file gốc.

`sim_dice.cjs` tách riêng khỏi `sim3d.cjs` vì **harness của sim3d cố tình tắt
`requestAnimationFrame` và để `performance.now()` luôn trả 0** — để vậy thì
`roll3d()` treo mãi không bao giờ xong. File mới có đồng hồ ảo nhảy 8ms mỗi khung.
Nó cũng **không đọc hằng `STD_N`/`STD_V` trong nguồn** mà suy ra từ vật thật:
hướng mặt lấy từ thuộc tính `normal` của BoxGeometry, số nút lấy từ số lần `arc()`
thực sự được gọi khi vẽ texture. Nếu đọc hằng thì test chỉ đang khẳng định lại
giả định của chính nó — lỗi đã mắc 2 lần trong dự án này.

**Thẻ hỏng chỉ lộ ra ngẫu nhiên**: phải đúng người bốc đúng lá mới chạm tới, nên
240 ván mô phỏng có thể không bao giờ chạy qua. `ui.mjs` giờ **gọi thử từng lá
một** trong cả 32 lá, với bot để bảng mua đất tự quyết chứ không đứng chờ bấm.
Hai cái bẫy khi viết test cho thẻ: (a) đừng đo lương qua **tiền mặt** — dừng ở
Huế xong bot mua luôn ô đó 240$ nên tiền ròng giảm dù đã nhận lương, phải đo
bằng `goCount`; (b) lá nào gọi `moveTo` thì người chơi phải là **bot**, không
thì bảng mua đất mở ra và test treo.

**`run.mjs` chỉ chạy bot**, nên nhánh người-thật của `takeTurn()` không có ai
phủ — luật tung tiếp là của riêng nhánh đó. Phép kiểm cho nó nằm ở `ui.mjs`: ép
`Math.random` để ra đôi 5+5, đi 0 → 10 (Thăm Tù) → 20 (Bãi Đỗ Xe) vì **hai ô đó
vô sự**; rơi vào ô đất là bảng mua đất mở ra rồi đứng chờ bấm và test treo (đã
mắc đúng lỗi này). Đã thử bỏ dòng `if(!p.bot) return endTurnPhase(p,true)` để
chắc test bắt được: nó đỏ đúng chỗ.

**`sim_net.cjs` không chạy qua phần di chuyển** — nó cố tình không gọi `takeTurn()`
(lượt người thật sẽ mở bảng mua đất rồi đứng chờ bấm), và harness để
`requestAnimationFrame` không gọi callback nên `tween()` sẽ treo. Đó là lý do lỗi
"quân tốc biến ở máy khác" lọt qua 14 phép kiểm nhiều máy. Phép kiểm cho nó nằm ở
`sim3d.cjs`: ở đó rAF bị tắt nên hoạt ảnh vừa bắt đầu là đứng lại — rất tiện, vì
chạy hoạt ảnh thì quân còn ở ô cũ, đặt thẳng thì quân sang ô mới. Đã thử bỏ nhánh
hoạt ảnh để chắc test bắt được: nó đỏ đúng chỗ.

**DOM giả của các harness thiếu `document.removeEventListener`** — trình duyệt
thật luôn có, nên code gỡ listener là đúng mà test đỏ. Đã thêm vào cả bốn harness.
Cùng loại với bài học dưới đây: test đỏ thì nghi test trước.

**Và `createElement("span")` của DOM giả phải hoạt động thật.** `esc()` thoát HTML
bằng cách set `textContent` rồi đọc `innerHTML` của một `<span>`; phần tử giả trả
`innerHTML` rỗng nên **mọi tên người chơi đi qua `esc()` thành chuỗi trắng**. Lỗi
này nằm im rất lâu vì chưa test nào đọc tên trong HTML. Đã vá cả bốn harness bằng
`spanEl()`.

**`joinSeat()` lấy ghế trống ĐẦU TIÊN mà không hỏi mình đã ngồi chưa.** Giao
diện thật ẩn nút *Vào ghế* khi đã có ghế nên không xảy ra, nhưng test gọi thẳng
hàm thì một người ngồi hai ghế. Trong `sim_net.cjs` phải kiểm `seatList` trước
khi gọi. (Bản chạy server không dính: `mkclient.py` thay vòng lặp đó bằng một
lệnh `claimSeat(0,…)`, và server khử trùng theo `cid`.)

**Bảng *Luật chơi* trong game hay tụt lại sau khi sửa luật.** Đã có lúc luật đấu
giá — luật mới lớn nhất — **không hề được nhắc một chữ** trong đó, chủ dự án phải
hỏi mới lòi ra. `ui.mjs` giờ có phép kiểm ép bảng ấy phải nhắc đủ các luật mới
(đấu giá, phiên tăng dần, tiền về đâu, thế chấp quá hạn, thứ tự lượt ngẫu nhiên,
số vòng, tự bấm tung tiếp, ra tù bằng 1-với-6). Sửa luật mà quên cập nhật bảng
là test đỏ.

**Sửa xong mà chủ dự án báo "vẫn bị" thì hỏi ván đó mở từ lúc nào.** Đã mất một
lượt đi tìm lỗi không có thật: bản gốc đã đúng, mô phỏng dựng lại đúng tình
huống cũng đúng, hoá ra trang trong trình duyệt là bản cũ còn trong bộ nhớ đệm
(ván đang chơi dở không tự nạp lại code). Mở link mới là hết.

**Bài học về test trong dự án này:** đã có **7 lần** test báo fail mà lỗi nằm ở
*test* chứ không ở code (trỏ sai file, **tham chiếu state cũ sau `newGame` — mắc lại
lần nữa**, đếm cộng dồn cả vật đã xoá, không cập nhật `matrixWorld`, không hủy
request đang treo, DOM giả thiếu `removeEventListener`). `newGame()` **gán lại `S`
thành object mới** (dòng `S={` trong nguồn), nên trong test phải gọi `getS()` SAU
`newGame()`, không thì sửa vào state cũ mà tưởng code sai.
Và **2 lần** script kiểm tra tự khẳng định lại giả định sai của chính nó (trục chữ
giữa bàn, quaternion lật thẻ). → Khi test fail, nghi test trước; và khi test pass
mà vẫn thấy lạ, kiểm lại công thức của test.

---

## 7. Việc còn treo

1. **Chưa ai thực sự chơi thử online.** Server pass 16/16 và long-poll xuyên đường
   hầm, nhưng chưa có hai người thật ngồi hai máy. Đây là việc đầu tiên nên làm.
2. **Chưa xem được bằng mắt.** Suốt dự án không có browser tools nên mọi thứ hình ảnh
   đều kiểm bằng toán và bằng số. Những thứ chỉ mắt thấy được: góc camera mặc định,
   cỡ chữ trên ô khi 8 người, nhà/biệt thự có đè chữ không. Thêm sau khi cho bàn cờ
   tràn màn hình: cột bảng bên phải che mất phần nào của bàn (có nút *Ẩn bảng*),
   và xúc xắc rơi ở giữa bàn có đè lên chữ ở mặt nỉ không. Chữ giữa bàn giờ là
   "Cờ Tỷ Phú" (cỡ 104px) chứ không còn "Tỷ Phú Đòn Bẩy".
3. **Trạng thái phòng giữ trong RAM** — server restart là mất ván. Muốn bền thì thêm
   file JSON hoặc SQLite.
4. **Chủ phòng thoát giữa ván** thì chưa có ai thay. Nên thêm: chuyển chủ phòng cho
   ghế kế tiếp, và nút bỏ lượt người mất kết nối. Liên quan: chủ phòng là
   `seats[0]`, mà `backToLobby()` xoá sạch ghế nên sau mỗi ván mới, **ai vào ghế 0
   trước thì thành chủ phòng** — chưa chắc là người cũ.
5. **Bot không bao giờ thế chấp và không bán chủ động** (0 lần/ván). Heuristic của bot
   chỉ vay rồi bán gấp. Người chơi vẫn có đủ 4 cửa.
6. Nếu chơi 3–4 người thấy nhạt → nới luật xây (xem mục 4).
7. **Lượt bot tung xúc xắc mất ~0,7s**, người thật ~0,9s. Chơi 8 người toàn bot thì
   vẫn phải chờ; nếu thấy chán thì cho bot bỏ qua hoạt ảnh.

---

## 8. Cấu trúc file

```
co-ty-phu-online/
├─ server.js          server Node thuần, không thư viện ngoài
├─ package.json       chỉ có "start": "node server.js"
├─ test_srv.cjs       18 phép kiểm trên server thật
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
   ├─ sim_dice.cjs    test xúc xắc 3D (đồng hồ ảo, suy số nút từ texture)
   ├─ sim_net.cjs     test nhiều người
   ├─ matrix.mjs      đo cân bằng theo từng phương án luật
   ├─ vn.mjs          đo cân bằng theo số người chơi 2–8
   ├─ pickcolors.cjs  tìm bộ màu tối ưu bằng OKLab
   ├─ vcard.cjs vdeck.cjs vdrag.cjs vfinal.cjs vorient.cjs vpawn.cjs
   │                  mấy script đo lẻ còn lại từ lúc dựng tầng 3D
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
