# Tiến trình — Cờ Tỷ Phú

> Tên game là **Cờ Tỷ Phú**. Mọi chữ "đòn bẩy" còn lại trong game là **thuật ngữ
> tài chính** (tỷ lệ đòn bẩy, hạng tín dụng), không phải tên — đừng đổi.
> Tên file `src/ty-phu-don-bay.html` giữ nguyên vì `mkclient.py` và cả 4 harness
> đều trỏ vào đó.

Ghi lại ngày **2026-12-08**, cập nhật **2026-12-15**. Đọc file này là nối lại
được việc ngay.

---

## 0. LÀM TIẾP TỪ ĐÂU  ← đọc mục này trước

Chốt ngày **2026-12-15**. Mọi thứ **đã commit và push hết**, `main` khớp
`origin/main` ở `113e56a` — reset máy không mất gì, `git clone` về là chạy được
ngay (`node server.js`, không cần `npm install`).

### Vừa làm xong trong đợt này (7 commit)

| Commit | Việc |
|---|---|
| `08f8a8d` | README: đường chơi **không cần cài Node** (bấm đúp `src/ty-phu-don-bay.html`) |
| `69b5b98` | **three.js lấy bản trong repo trước**, CDN chỉ là đường lui |
| `b0857f2` | Ô **Hoạt ảnh** trên thanh trên (cứu máy bị Windows tắt hiệu ứng chuyển động) |
| `1f09c18` | **Thuế tài sản luỹ tiến**, tính cả vốn công trình |
| `f9eab9c` | **Thẻ CẢ BÀN** (4 lá) + nâng giá 12 lá phạt |
| `29122a3` | **Sự kiện tự sinh** giữa ván, 8 loại, random 8–20 vòng |
| `113e56a` | **Bịt vòng xoay thế chấp** (phí tăng dần + nghỉ bắt buộc) |

Trước đó cùng đợt: nút **Giải thể** (`d197157`) và đưa `public/three.min.js` vào
repo (`7db63f7`).

### VIỆC TIẾP THEO — chưa làm, đang chờ quyết

**1. Chơi thử một ván ~100 vòng với người thật.** Đây là việc đáng làm trước
nhất. Cả bốn thay đổi cân bằng ở trên (thuế luỹ tiến, thẻ CẢ BÀN, sự kiện tự
sinh, chặn xoay thế chấp) **chưa ai chơi thử bằng tay** — mà mô phỏng bot thì
**không mô hình hoá được** tình huống của chủ dự án (xem cảnh báo ở mục thuế:
bot chết dần nên ngôi đầu đổi liên tục, người thật thì không ai chết).

**2. "Hạn tính dồn" bản nhẹ — chủ dự án đang cân nhắc.** Đã giải thích và chủ dự
án nói *"cái b là sao, chưa hiểu lắm"*, giải thích xong thì chưa chốt. Nội dung:
giải chấp thì `aucN` **giảm 1** thay vì về 0 (bản nặng là không giảm gì cả —
**đã loại**, vì phạt oan người thế chấp hai lần ở hai thời điểm xa nhau trong
ván dài). Đây là cách duy nhất thật sự **đưa đất lên sàn**.

**3. Vấn đề GỐC chưa giải: đất không bao giờ quay lại thị trường.** Mua hết bàn
rồi thì đất chỉ đổi chủ qua **đấu giá hoặc phá sản** — nên "đầu game mua nhiều
đất là thắng", và giữa ván đã đoán được ai thắng. Mọi phép đo đều chỉ về đây:

> Thuế luỹ tiến **không** thu hẹp khoảng cách (89,4x → 85,7x) vì tiền thuế **rời
> khỏi bàn** — nó phạt thằng giàu mà không giúp thằng nghèo. Siết mức vay thì
> **đánh nhầm người**: hạ `limitRatio` còn 25% làm margin call tăng **×12** và
> người nghèo nhất chỉ còn vay được 68$ thay vì 258$.

Đề xuất đang để ngỏ: **nối thuế luỹ tiến vào hệ thống đấu giá đã có sẵn** — thằng
giàu không nộp nổi thuế bằng tiền mặt thì **ô đất bị mang ra đấu giá cả bàn**,
thay vì ngân hàng âm thầm nuốt. Lúc đó thuế mới thành thứ *chuyển đất* chứ không
chỉ *đốt tiền*.

**4. Hai chỗ nhịp điệu đã đo mà chưa sửa:**
- **Thẻ CẢ BÀN hơi thưa** — 37 vòng một lần, nhiều ván không gặp lá nào. Muốn dày
  hơn thì lên 3 lá mỗi bộ.
- **Chu kỳ thị trường nhấp nháy** — đổi trạng thái **1,6 vòng một lần** (62 lần
  một ván!), không trạng thái nào trụ đủ lâu để có sức nặng nên người chơi ngừng
  để ý. Sửa: mỗi vòng có ~70% **giữ nguyên** trạng thái, chỉ 30% mới bốc lại →
  suy thoái kéo 3–5 vòng thì ×0,7 tiền thuê và +4% lãi mới thật sự cắn.

### Chạy lại bộ test (từ trong thư mục `tools/`)

```
cd tools && node build.cjs      ← BẮT BUỘC chạy trước, sim.mjs bị .gitignore
node ../tools/ui.mjs            ← 60 phép kiểm
node sim_net.cjs                ← 24
node sim3d.cjs                  ← 28
node sim_dice.cjs               ← 19
node ../tools/run.mjs           ← 240 ván mô phỏng
```

> `sim.mjs` **không nằm trong repo** (`.gitignore`), nên clone về là phải
> `node build.cjs` trước, bằng không mọi bộ test đều báo không tìm thấy module.
>
> **`sim.mjs` giờ là CRLF** (do `core.autocrlf=true`). Mọi script vá chuỗi nhiều
> dòng phải `.replace(/
/g,"
")` trước, bằng không khớp hụt mà không báo gì.
> Đã mất mấy lượt vì chuyện này.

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

**Hoặc bấm đúp `CHOI-CO-TY-PHU.bat`** ở thư mục gốc — nó làm cả ba việc: bật máy
chủ, mở đường hầm Cloudflare, rồi in ra link và chép sẵn vào clipboard. Đóng cửa
sổ là tắt sạch cả hai tiến trình. Không mở được đường hầm (hay gặp nhất là
Cloudflare trả **429** vì mở quá nhiều lần trong thời gian ngắn) thì nó tự rơi
về chế độ trong nhà, in ra `http://<IP máy>:3000` cho mấy máy cùng wifi.

> File `.bat` chỉ là vỏ bọc, việc thật nằm trong `tools/chay.ps1`. Lý do:
> batch xử lý chuỗi quá yếu — bắt URL trong log cloudflared bằng `findstr` rồi
> nhét vào biến là một mớ `for /f` dễ vỡ, còn `for /f "tokens=14"` để lấy IPv4
> từ `ipconfig` thì **phụ thuộc ngôn ngữ Windows**, máy tiếng Anh với tiếng Việt
> ra số cột khác nhau. PowerShell có regex và `Get-NetIPAddress`.
>
> **File `.bat` BUỘC phải dùng xuống dòng CRLF.** Lưu bằng LF thì Windows không
> chạy được **và không báo lỗi gì cả** — cửa sổ nháy một cái rồi tắt. Đã mắc.
>
> `cloudflared` in link ra **stderr**, không phải stdout. Bắt nhầm luồng là chờ
> mãi không thấy link trong khi đường hầm vẫn chạy ngon.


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

**Margin call chỉ siết SAU khi đã trả xong nợ**, không siết giữa phiên huy động
vốn. Để ý hai con số trên bảng: thế chấp thu **50%** giá đất, mà hạn mức vay
cũng đúng **50%** giá đất chưa thế chấp. Hai số bằng nhau nên thế chấp vừa cộng
vào tiền mặt bao nhiêu thì hạn mức tụt đúng bấy nhiêu — ai đã vay chạm trần
(tức đúng người đang buộc phải thế chấp để có tiền trả) bị `marginCall()` siết
lại đúng bằng số vừa thu, **tiền mặt không nhúc nhích**. Bán công trình cũng
net 0 (thu 50% vốn xây, hạn mức tụt 50% vốn xây); bán gấp chỉ còn net 5% giá
đất. Người thật bấm Thế chấp mà nút *Trả* vẫn mờ; bot thì quay 40 lượt trong
`botRaise()` bán sạch gia sản rồi phá sản vì một món nợ 200$ trong khi còn
2.500$ tài sản. Cách sửa: cờ `RAISING` (ngoài `S`, là trạng thái nhất thời của
máy) bật trong `demand()` suốt phiên huy động vốn, `marginCall()` thấy cờ thì
đứng yên; `demand()` gọi lại một lần sau `settle()` hoặc sau khi hoãn nợ. Test
`ui.mjs` khóa lại chỗ này — bỏ cờ là đỏ ngay.

> Đừng "sửa" bằng cách hạ `limitRatio`: nó đổi cả cân bằng vay mượn từ đầu ván,
> trong khi lỗi chỉ nằm ở **thời điểm** siết.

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

**GIẢI THỂ — rút khỏi ván giữa đường.** Nút ở cuối bảng *Quản lý tài sản*. Ván
60–150 vòng thì có người phải đi là chuyện thường, mà bỏ đi lặng lẽ thì đất của
họ **khóa cứng tới hết ván**: không ai mua, không ai xây, kinh tế chết một góc.

Khác phá sản đúng ba chỗ, mỗi chỗ một lý do:

| | Phá sản | Giải thể |
|---|---|---|
| Giá thanh lý | 55% (bán gấp) | **70%** (bán chủ động — rút có kế hoạch, không bị siết) |
| Đất sau đó | đóng băng 1 vòng | **không đóng băng**, về như ban đầu, lên sàn ngay |
| Thứ tự trả | ① NH → ② kẻ kết liễu → ③ chủ nợ | ① NH → ② chủ nợ (**không có kẻ kết liễu** — không ai hạ ai) |

**Tiền còn lại sau khi trả hết thì BIẾN MẤT cùng người chơi, không chia cho ai.**
Chia là mở đường tiếp tay: hai người bắt tay, một người dồn đất cho người kia
rồi giải thể để bơm nốt tiền mặt sang. Test khóa đúng chỗ này bằng cách đo
**tổng tiền mặt cả bàn** trước/sau.

Luật chia cho chủ nợ (lớn trước, đồng hạng chia theo tỷ lệ) tách ra thành
`payCreditors()` dùng chung với `bankrupt()` — cùng một luật, chỉ khác con số
bậc in ra nhật ký.

**Và cái bẫy đã mắc một lần với phá sản thì mắc lại y nguyên ở đây:** người vừa
rút không bấm được *Kết thúc lượt* (`myMove()` chặn người đã chết) mà người khác
chưa tới lượt để bấm hộ — **ván đứng im vĩnh viễn**. Nên `giaiThe()` tự gọi
`nextTurn()` khi `S.cur` đang là người ấy.

Chỉ bấm được **trong lượt của mình**: server chỉ nhận cú đẩy của người đang đến
lượt, cho bấm ngoài lượt là thấy đổi trên máy mình rồi bị state kế ghi đè. Ngoài
lượt thì nút **mờ kèm lý do** theo đúng luật của bảng. Có bảng hỏi lại bày đúng
con số của `giaiTheSo()` — hàm đó là nguồn duy nhất, `giaiThe()` cũng gọi nó, kẻo
hứa một đằng trả một nẻo. Cờ `p.quit` để bảng theo dõi ghi *giải thể* chứ không
phải *phá sản*.

**THUẾ TÀI SẢN LUỸ TIẾN, VÀ TÍNH CẢ VỐN CÔNG TRÌNH.** Chủ dự án báo: chơi với
người quen thì ván kéo tới ~100 vòng, ai cũng leo lên 2–3k, *"tiền cứ nhận thằng
này đạp nhà thằng nọ rồi trả quay vòng, không có lại mượn xong vẫn xây nhà bình
thường, rồi nợ cứ dần được trả"* — giữa ván không còn một áp lực nào, và cú chí
mạng duy nhất còn lại là đạp phải biệt thự.

Hai chỗ rò, cả hai **đo được** chứ không đoán:

1. **Thuế không tính công trình một đồng nào.** `land_` chỉ cộng `BOARD[i].p`,
   nên thằng ôm 10 ô đầy biệt thự nộp thuế **y hệt** thằng ôm 10 ô đất trống —
   trong khi công trình mới là thứ nhân tiền thuê lên hàng chục lần. Cỗ máy làm
   giàu được **miễn thuế hoàn toàn**.
2. **Thuế 2% phẳng không theo kịp quy mô.** Số học dòng tiền, không cần bot:

   | Cơ sở thuế | Thuế 2% phẳng | Còn lại sau lương 200$ | Thuế luỹ tiến | Còn lại |
   |---|---|---|---|---|
   | 400$ (mới chơi) | 8$ | +192$ | 8$ | +192$ |
   | 2.000$ (giàu) | 40$ | +160$ | 92$ | +108$ |
   | 2.800$ (dẫn đầu) | 56$ | **+144$** | 164$ | +36$ |
   | 3.600$ (ôm cả bàn) | 72$ | **+128$** | 236$ | **−36$** |

   Tiền thuê chỉ **chạy vòng** giữa người chơi, không rời khỏi bàn. Van xả thật
   chỉ có thuế + lãi ngân hàng. Thuế phẳng thì người dẫn đầu **mỗi vòng vẫn lãi
   ròng 144$ chỉ nhờ đi vòng quanh** → tổng tiền tự phình, đúng như đã báo.

Giờ cơ sở thuế = **giá đất + vốn công trình**, đánh **luỹ tiến theo bậc** kiểu
thuế thu nhập: `taxBands` = 800$@2% · 800$@5% · phần còn lại @9%. Mốc 800$ lấy
từ số đo thật (người chơi giữa bàn có cơ sở ~420$ nên **bậc đầu không chạm tới
họ**). Đánh theo **PHẦN VƯỢT** chứ không đánh lại trên toàn bộ — không có vách
đá kiểu "thêm 1$ tài sản, thuế gấp đôi". Test khoá cả ba điều đó.

Đo trên mô phỏng 4 người, ai cũng xây tới trần, 100 vòng: thuế người dẫn đầu
**31$ → 82$/vòng**, phá sản gần như không đổi (2,42 → 2,20), nhà/ván 13,4 → 11,4
(vẫn đáng xây). Người ôm cả bàn đầy biệt thự giờ nộp thuế **vượt cả tiền lương**.

> **Nói rõ thứ mô phỏng KHÔNG chứng minh được:** khoảng cách dẫn đầu/giữa gần
> như không đổi (89,4x → 85,7x). Tiền thuế **rời khỏi bàn** nên nó phạt thằng
> giàu mà **không giúp thằng nghèo đồng nào**. Muốn người ít đất có cơ hội thì
> phải là cơ chế khác — thuế không làm được việc đó.
>
> **Và bot không mô hình hoá được cảnh này.** Trong mô phỏng bot *chết* (100
> vòng chỉ còn 1,6/4 người) nên ngôi đầu đổi liên tục: người dẫn đầu ở vòng 25
> chỉ thắng 33% số ván — trong khi người thật than là *giữa ván đã đoán được ai
> thắng*. Người thật không ai chết nên dẫn đầu cứ thế cộng dồn. Đã thử đo 4
> phương án "cho người nghèo ngoi lên" (quỹ thuế, bỏ vốn công trình khỏi hạn
> mức…) và **số ra loạn, không kết luận được gì** — đừng lặp lại bằng bot.

**THẺ "CẢ BÀN" — cú sốc từ bên ngoài.** Theo yêu cầu: thêm sự kiện bất ngờ giữa
ván, nằm luôn trong hai bộ thẻ sẵn có, **một người bốc thì cả đám chịu**.

| Bộ | Lá | Đánh vào |
|---|---|---|
| Cơ Hội | Bong bóng bất động sản vỡ — cả bàn nộp **4%** (đất + vốn công trình) | **quy mô tài sản** |
| Cơ Hội | Gói kích cầu — mỗi người **+120$** | chia đều → tương đối lợi cho người ít đất |
| Khí Vận | Thuế công trình đặc biệt — **30$/nhà, 120$/biệt thự** | **người xây nhiều** |
| Khí Vận | Siết tín dụng toàn thị trường — trả ngay **12% dư nợ** (≥60$) | **người vay nhiều** |

Mỗi bộ cố ý có **một lá đánh theo quy mô và một lá chia đều**: chỉ lá đánh-theo-
quy-mô thì bộ thẻ thành thuế thứ hai, chỉ lá chia-đều thì không cản được ai.

> **Cái bẫy kiến trúc phải tránh ở đây:** lượt chạy trên **máy người bốc**, nên
> `demand()` cho người ở xa sẽ bật **bảng huy động vốn nhầm máy** — tức bắt
> người bốc tự tay chọn bán ô đất nào của người ta. Nên có cờ `o.auto`: thẻ
> CẢ BÀN luôn đi đường `botRaise`, ngân hàng tự thanh lý, ai cũng chịu cùng một
> luật. Lá *"Sinh nhật bạn"* cũ cũng thu tiền người khác nhưng chỉ 10$ nên gần
> như luôn trả được bằng tiền mặt — lỗ hổng này ngủ yên từ lâu.
>
> `thuCaBan()` đi theo **thứ tự lượt** chứ không theo thứ tự ghế, và kiểm lại
> `q.dead` mỗi vòng lặp vì có người vừa phá sản vì chính lá đó.
>
> `plain()` (dùng cho mặt thẻ 3D) phải biết thêm `&mdash; &ndash; &rarr;` —
> thiếu là thực thể HTML lọt nguyên ra mặt thẻ. Test cũ bắt được ngay.

**Nâng giá 12 lá phạt** (yêu cầu "lên xíu"): phạt tốc độ 15→50$, khám bệnh
50→80$, viện phí 100→150$, học phí 50→80$, đại tu 25/100→40/140$, sửa đường
40/115→55/150$, bảo trì 2%→3%, quản lý danh mục 5→8$/ô, truy thu 10%→15% tiền
mặt, chậm trả nợ 150/80→200/110$, siết tín dụng 10%/50$→12%/80$.

Cán cân bộ thẻ sau khi đổi (chạy **từng lá** trên cùng một thế cờ 4 người):
Cơ Hội **4 lá cho 801$ / 11 lá lấy 2.166$**, Khí Vận **9 cho 726$ / 10 lấy
1.653$**. Nghiêng hẳn sang phạt — **đó là chủ ý**, để chống lại chuyện tổng tiền
tự phình. Phá sản/ván chỉ nhích 0,08 → **0,12**, tức căng thêm chứ không bạo.

Bộ thẻ giờ **21 Cơ Hội + 22 Khí Vận**.

**VÒNG XOAY THẾ CHẤP — lỗ hổng tín dụng, đã bịt.** Chủ dự án đặt đúng câu hỏi:
*"nếu vừa thế chấp để có tiền, chưa gì đã có người đạp nhà trả tiền, xong giải
chấp rồi lại thế chấp — vậy bao giờ nó mới lên được sàn?"* Câu trả lời cũ:
**không bao giờ.**

`doMortgage()` đặt `aucN=0`, mà nút *Giải chấp* lại `aucN=0; aucGo=null` — **xoá
trắng bộ đếm hạn**. Hạn là `2 + số công trình`, đất thế chấp thì không có công
trình nên đúng 2 vòng. Giải chấp trước hạn là đồng hồ về 0, thế chấp lại là đếm
từ đầu. Vô hạn.

Và nó **không chỉ là chuyện đất không lên sàn** — đó mới là phần nhẹ. Mỗi vòng
xoay mất đúng **5% giá đất** (giải chấp 55% − thế chấp 50%), trong khi vẫn cầm
50% giá đất bằng tiền mặt suốt 2 vòng → **lãi thực 5%/vòng**, tức **rẻ hơn MỌI
hạng tín dụng** (AAA 6% · A 9% · B 13% · C 18%). Ai hạng C đáng phải chịu 18%
thì cứ xoay thế chấp là vay được giá 5%: một đường tín dụng **đi vòng qua toàn
bộ hệ thống hạng tín dụng**, thứ làm nên game này.

Bịt bằng **hai khoá cùng lúc** (chủ dự án chọn cả hai):

| | |
|---|---|
| **Phí tăng dần** | mỗi lần giải chấp lại thì tiền giải chấp **+5%**, trần **75%** |
| **Nghỉ bắt buộc** | giải chấp xong thì ô đó phải nghỉ **3 vòng** mới thế chấp lại được |

Phí tăng dần một mình vẫn cho xoay liên tục trong cùng một vòng; nghỉ bắt buộc
một mình thì xoay chậm lại nhưng vẫn rẻ mãi. Phải cả hai.

Sau khi bịt, đo lại trên ô đắt nhất (TP.HCM 400$, cầm được 200$):

| Lần xoay | Tiền giải chấp | Phí | Lãi thực/vòng | |
|---|---|---|---|---|
| 1 | 220$ | 20$ | 5% | vẫn rẻ hơn AAA |
| 2 | 240$ | 40$ | 10% | đắt hơn hạng A |
| 3 | 260$ | 60$ | 15% | đắt hơn hạng B |
| 4 | 280$ | 80$ | 20% | **đắt hơn hạng C** |

Tức lần đầu vẫn là đường cứu nguy chính đáng (và nên thế — thế chấp sinh ra để
cứu nguy), nhưng xoay tới lần 4 là đắt hơn khoản vay tệ nhất. Tự nó hết lời.

> **Gom 11 chỗ tính tiền giải chấp về một hàm `giaGiaiChap(i)`.** Trước đây bảng
> quản lý, bảng huy động vốn, `botRaise`, giá sàn đấu giá, chốt sổ đấu giá, hỏi
> giải chấp đầu lượt và bảng luật **mỗi chỗ tự nhân `c.p*CFG.redeem`**. Thêm luật
> mới mà sót một chỗ là nút ghi một giá, trừ tiền một giá khác — kiểu lỗi không
> ai báo.
>
> **Chỗ dễ quên nhất: xoá `rdN`/`rdNghi` khi ô ĐỔI CHỦ.** Bán chủ động, bán gấp,
> đấu giá, phá sản, giải thể — cả năm đường. Quên là người mua lại một ô "đã xoay
> 4 lần" phải trả **75%** để giải chấp ngay lần đầu: phạt oan, mà không một chữ
> giải thích.
>
> Và `doMortgage()` tự chặn khi đang nghỉ chứ không tin mỗi `disabled` của nút —
> bot lẫn bảng huy động vốn đều gọi thẳng hàm này.

**Không chọn phương án "hạn tính dồn"** (`aucN` không về 0 khi giải chấp): đó là
cách duy nhất thật sự **đưa đất lên sàn**, nhưng nó phạt cả người thế chấp hai
lần ở hai thời điểm khác nhau trong một ván dài — mà đó là việc chính đáng.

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
- **BỎ HẲN NHẠC TỰ SINH.** Ba bài Web Audio (*Dạo phố / Chợ Tết / Nhịp nhàng*)
  đã xoá theo yêu cầu — lần đầu bị chê *"nghe sợ ma, sêm sêm nhau"*, viết lại cho
  có giai điệu rồi vẫn bị bỏ khi đã có thư viện nhạc thật. Nhạc tự sinh không đấu
  lại nhạc người viết, **đừng thêm lại**.

  > Đổi lại: bản artifact một-file **không còn nhạc nền nào** — nó không có
  > server để đọc thư mục. Bảng *Âm thanh* tự biết: không có bài nào thì chỉ
  > đường bỏ nhạc vào, thay vì bày công tắc bật rồi không phát gì.
  >
  > Lúc cắt khối nhạc tự sinh tôi **xoá nhầm luôn `tep` / `dsTep` / `batTep` /
  > `baiKhac` / `lapMotBai`** — chúng nằm chung khối. Trang nổ `dsTep is not
  > defined` ngay khi mở bảng. Bốn bộ test vẫn xanh vì harness không có DOM thật
  > để mở bảng — chỉ trình duyệt mới bắt được.

- **DANH SÁCH VÀI TRĂM BÀI: BỐC NẮM, ĐỪNG BẮT TÌM.** Tìm theo tên là vô dụng khi
  có 450 bài — không ai nhớ nổi tên. Mặc định bày **20 bài bốc ngẫu nhiên**, có
  nút *Bốc 20 bài khác* và *Xem tất cả*. Mấy bài trong `public/nhac/` **luôn đứng
  đầu**, không bỏ vào bông bốc: chúng chỉ có vài cái, lẫn vào 450 bài kia là cầm
  chắc không bao giờ thấy lại.

  > Nắm đang bày giữ ngoài `draw()` (`nhacBay`), bằng không mỗi lần vẽ lại bảng
  > — bấm nút, kéo thanh âm lượng — là danh sách nhảy loạn.

- **ĐUỔI NGƯỜI KHỎI SẢNH.** Chủ phòng (`seats[0]`) thấy nút *Đuổi* ở mọi ghế trừ
  ghế mình. Máy chủ kiểm lại cả hai điều đó chứ không tin giao diện: người thường
  đuổi → **403**, chủ phòng tự đuổi mình → **400** (*"muốn ra thì bấm Rời ghế"* —
  tự đuổi là ghế 0 sang tay người khác giữa chừng).

  > Bản artifact ghi thẳng vào db nên không có ai kiểm quyền hộ: `kickSeat()`
  > **đọc ghế trước rồi mới xoá**, và chỉ xoá khi `uid` còn khớp. Giữa lúc bấm,
  > người đó có thể đã tự rời và người khác vào đúng ghế ấy — xoá mù là đuổi
  > nhầm người vô can.

- **MỜI XÂY KHI VỀ ĐẤT CỦA MÌNH.** Trước chỉ ghi một dòng nhật ký rồi thôi, mà
  quyền xây **mất ngay khi hết lượt** — mất lượt vì không ai nhắc là ấm ức thật.
  Giờ mở bảng kiểu *aside* (bàn cờ phía sau vẫn xoay được) với tiền thuê trước và
  sau khi xây. Chỉ mời người thật, và chỉ trên máy của chính họ.

  > Nút *Xây* kiểm lại `canBuild` chứ không tin `disabled`, và **nói ra khi không
  > xây được** thay vì im lặng — bấm mà không có gì xảy ra là kiểu hỏng khó chịu
  > nhất. Gặp khi lượt đã trôi qua trong lúc bảng còn mở.

- **TỰ KẾT THÚC LƯỢT.** Chọn 10/20/30/60 giây ở thanh trên, nhớ theo máy. Đồng hồ
  đếm ngược hiện ngay trên nút (*Kết thúc lượt (9)*). Ba điều phải giữ, đã đo
  từng cái:
  - **chỉ đếm ở máy của chính người đến lượt** — máy khác cũng đếm rồi đẩy là hai
    máy cùng chuyển lượt;
  - **đang mở bảng thì dừng đếm** — đang cân nhắc mua đất mà bị cướp lượt thì tức
    hơn là chờ. Đóng bảng thì đếm lại từ đầu;
  - chỉ đếm ở pha `acted`; pha `roll` là chưa tung, tự bỏ lượt là vô lý.

- **NÚT CHƯA BẤM ĐƯỢC THÌ MỜ KÈM LÝ DO, KHÔNG BIẾN MẤT.** Bảng *Quản lý tài sản*
  trước đây dựng nút bằng điều kiện "được phép thì mới in ra", nên hai cảnh rất
  hay gặp lại trông như game hỏng:

  | Cảnh | Người chơi thấy |
  |---|---|
  | Vừa thế chấp để trả nợ → hết tiền mặt | Ô đã thế chấp **không có nút nào cả**, mà dòng mô tả vẫn hứa *"chỉ giải chấp được"* |
  | Ô đất có công trình | **Không có** *Thế chấp* lẫn *Bán*, không một chữ giải thích — trong khi ô bên cạnh chưa xây thì lại có |

  Nút vắng mặt thì không phân biệt được **"không được phép"** với **"game quên
  làm"**. Giờ nút vẫn in ra, `disabled`, và lý do nói bằng **chữ trong dòng mô
  tả** chứ không chỉ nằm trong `title` — không ai rê chuột vào từng nút mờ để hỏi
  vì sao. Hai câu mới: *"còn công trình — bán công trình trước mới thế chấp / bán
  đất được"* và *"thiếu 77$ nữa mới giải chấp được"* (có luôn con số còn thiếu).

  Luật cũ **không đổi**: đất đang thế chấp vẫn chỉ có đúng nút *Giải chấp*, không
  *Bán* / *Đấu giá* — phép kiểm cũ khoá chỗ đó vẫn xanh.

  > Dấu vết còn sót trong chính bộ test: phép kiểm *"đất đang thế chấp chỉ còn nút
  > Giải chấp"* có dòng `p.cash=3000; // đủ tiền, để nút Giải chấp chắc chắn hiện`.
  > Người viết đã biết nút biến mất khi thiếu tiền và **đi vòng qua nó** thay vì
  > coi đó là lỗi. Test đi vòng qua một hành vi lạ thì hành vi lạ đó sống rất lâu.

  Và chốt cửa ở handler `data-rd` chứ không tin mỗi `disabled`: thiếu tiền hoặc ô
  không còn thế chấp thì thoát sớm, khỏi trừ tiền thành âm.

- **ĐẨY BỊ TỪ CHỐI THÌ PHẢI MỞ KHÓA ĐỂ NHẬN LẠI STATE.** Tìm ra lúc chơi thử
  thật hai máy: một bên chạy tới **vòng 4** trong khi bên kia đứng ở **vòng 2**,
  khác nhau cả thị trường, cả vị trí quân, cả tiền — **không bên nào báo lỗi gì**.

  `pushState()` đoán trước `appliedSeq = pushSeq` để khỏi áp lại gói của chính
  mình. Khi server **từ chối** (403 *"chưa đến lượt bạn"* — máy này đang giữ
  state đã rẽ khỏi state chung), con số đoán đó thành **cái khóa tự đóng**: đúng
  gói mang số ấy của server bị `applyRoom()` bỏ qua, và hai máy lệch nhau vĩnh
  viễn. Giờ đẩy hỏng thì `appliedSeq = -1` — server là trọng tài, máy nào sai thì
  máy đó chịu, nhận lại bản của server ở gói tới.

  > Phân biệt cho đúng: `false` là **từ chối**; `true` là bản artifact ghi thẳng
  > vào db (không trả seq) — đó là **thành công**, phải giữ nguyên số vừa đoán,
  > mở khóa nhầm ở đó là mỗi cú đẩy lại tự áp lại state của chính mình.

  Đo lại bằng hai tab thật: A đẩy khi chưa đến lượt → `lastError` báo, `appliedSeq`
  về −1; B đi một lượt → A nhận gói mới, giá trị bịa bị xóa, hai máy khớp từng
  con số (vị trí, vòng, turnNo, tiền).

- **MÁY Ở XA CŨNG PHẢI NGHE VÀ THẤY THẺ BÀI.** `drawCard()` chỉ chạy trên máy
  đang tính lượt, nên trước đây người ngồi xem chỉ được **một dòng chữ** ở thanh
  dưới — đúng kiểu "chỉ đứa mở server mới thấy hoạt ảnh". Giờ `renderNotice()`
  so chữ ký lá thẻ với `noticeSeen`, mới thì phát `SFX.rutThe()` và gọi
  `B3.xemThe()`.

  `xemThe()` khác `drawCard + waitCard` ở chỗ **không chờ bấm**: tự cất sau 1,8s.
  Chờ bấm thì người ngồi xem bị lá thẻ của người khác chắn tầm nhìn cho tới khi
  họ tự đóng. Máy tự bốc thì đánh dấu `noticeSeen` ngay lúc đặt `S.notice`, nên
  không diễn lại lần hai khi `cardBusy` tắt.

  Đo hai tab: máy ngồi xem gọi `xemThe` **1 lần**, lá thẻ 3D hiện rồi tự cất,
  `btnManage` vẫn bấm được suốt — không bị chặn.

- **MẤT HOẠT ẢNH MÀ BÀN CỜ VẪN HIỆN = `prefers-reduced-motion`, KHÔNG PHẢI
  THREE.JS.** Hai triệu chứng này rất dễ lẫn, mà nguyên nhân khác hẳn nhau —
  đã đoán nhầm một lần và sửa nhầm chỗ:

  | Thấy gì | Nguyên nhân |
  |---|---|
  | **Bàn cờ trắng trơn**, không bấm được gì | `THREE` không nạp được (xem mục dưới) |
  | Bàn cờ hiện bình thường, chỉ **xúc xắc không lăn, quân nhảy thẳng ô, thẻ không bay** | **`prefers-reduced-motion:reduce`** |

  `RM()` trong khối 3D chặn đúng bốn chỗ: xúc xắc (`roll3d`), quân đi (`hop`),
  quân bay (`glide`), lá thẻ (`drawCard`/trả thẻ). Đúng và chỉ đúng mấy thứ
  người chơi kể ra.

  Windows 11 tắt **Cài đặt → Trợ năng → Hiệu ứng hình ảnh → Hiệu ứng động** là
  cờ đó bật. Nhiều người tắt cho máy yếu đỡ giật, máy công ty/trường có khi tắt
  sẵn — nên đây **không phải ca hiếm**, và game thì bỏ hoạt ảnh **mà không nói
  một chữ**: nhìn vào chỉ thấy "máy tao không có animation", không ai đoán ra là
  do một cài đặt của hệ điều hành.

  Giờ có ô **Hoạt ảnh** trên thanh trên: *Theo máy* (mặc định, vẫn tôn trọng
  trợ năng) · *Luôn bật* · *Luôn tắt*. Nhớ theo máy trong `localStorage`, cùng
  kiểu với cỡ chữ và âm lượng. **Giữ mặc định là "theo máy"** — người bật giảm
  chuyển động thường có lý do thật (say xe khi nhìn chuyển động), đừng ép họ.

  Đo trong trình duyệt bằng cách ép `matchMedia` báo `reduce:true` (dựng lại
  đúng máy người chơi), rồi **bấm giờ `B3.hop` đi 5 ô**:

  | Ô chọn | Thời gian đi 5 ô |
  |---|---|
  | Theo máy | **0 ms** — nhảy thẳng, đúng triệu chứng đã báo |
  | Luôn bật | **1.327 ms** — chạy thật, dù máy vẫn bảo giảm |
  | Luôn tắt | 0 ms |

  > Bấm giờ là cách đo duy nhất ở đây: `RM()` nằm trong closure của `B3`, gọi
  > thẳng từ ngoài không được. Nhưng `B3.hop` có trong API, mà hoạt ảnh thật thì
  > **tốn thời gian** — 5 ô × 250 ms. Bị bỏ qua thì trả về gần 0 ms.

- **THREE.JS: BẢN TRONG REPO TRƯỚC, CDN CHỈ LÀ ĐƯỜNG LUI.** Người đầu tiên tải
  folder về gặp ngay: *"một số máy chạy bình thường, một số máy không có bot lẫn
  hoạt ảnh"*. Không phải máy yếu, không phải game hỏng — **cdnjs bị chặn** (mạng
  trường, DNS lọc, chặn quảng cáo) nên `THREE` không tồn tại, `B3.ready=false`,
  bàn cờ không dựng. Mà **nút tung xúc xắc nằm trong WebGL**, nên mất bàn cờ là
  mất luôn cả đường bấm: nhìn vào đúng như ván đứng hình.

  `mkclient.py` đã ghi sẵn cái bẫy này từ lâu và bản `public/index.html` thì an
  toàn (lấy `three.min.js` cùng gốc với trang) — nhưng **bản gốc `src/` vẫn ghim
  CDN**, mà đó lại đúng là file người tải folder về bấm đúp để chơi với bot.
  Giờ `src/` nạp `../public/three.min.js` trước, hỏng mới lui về CDN, hỏng cả hai
  thì **in ra màn hình một bảng nói phải làm gì** thay vì để trắng trơn.

  Đo thật trong trình duyệt, cả ba cảnh:

  | Cảnh | Kết quả |
  |---|---|
  | Có bản local | nạp đúng 1 file `../public/three.min.js`, r128, `B3.ready=true`, có canvas |
  | Local 404 | tự thêm thẻ CDN, THREE vẫn có, `B3.ready=true`, ván chạy |
  | Hỏng cả hai | hiện bảng *"Không nạp được thư viện 3D"*, không màn hình trắng |

  > **Giả lập "local 404" phải đặt file sâu ít nhất 2 cấp.** Đặt ở gốc dự án thì
  > trình duyệt **kẹp `..` lại ở root**, `../public/three.min.js` vẫn giải đúng ra
  > file thật — thử ở đó là thấy "pass" mà thật ra chưa chạy qua nhánh nào.
  >
  > **ĐỪNG viết chuỗi thẻ script trống ra, kể cả trong ghi chú.** `tools/build.cjs`
  > cắt phần JS bằng `indexOf` đúng chuỗi đó; viết nó trong comment là cắt nhầm từ
  > chỗ comment và **cả bốn bộ test nạp phải nửa file**. Mắc ngay lúc viết khối
  > này. Nên mấy thẻ ở đó đều mang thuộc tính (`data-three-cdn`, `data-three-check`).
  >
  > Và trong `mkclient.py`, chỗ cắt khối phải **neo bằng cả thẻ**
  > `<script data-three-check>` chứ không bằng mỗi tên thuộc tính: ghi chú phía
  > trên có nhắc tên ấy, tìm trơn là trúng vào comment, điểm cắt nhảy về trước
  > khối và bản server **còn nguyên đường lui CDN**. Cũng mắc một lần.

- **ÂM THANH TỰ TỔNG HỢP, KHÔNG TẢI FILE.** Tiếng quân đi, rút thẻ, cất thẻ, đổ
  xúc xắc — tất cả dựng bằng Web Audio ngay trong trang. Hai lý do, cả hai là
  bài học của chính dự án này:
  - bản artifact là **một file HTML duy nhất**, không có chỗ đặt `.mp3`;
  - lấy từ CDN thì đúng vào cái bẫy đã dính với three.js — máy nào bị chặn là
    mất tiếng, mà chẳng có dấu hiệu gì để đoán ra.

  Công thức đều là **nhiễu trắng qua bộ lọc dải + vài hình sin**, không có mẫu
  ghi âm nào: bước chân = một hạt nhiễu 1,8 kHz cộng hình sin 160 Hz tắt nhanh;
  xúc xắc = 11 hạt nhiễu 2,6–4,4 kHz thưa dần rồi chốt bằng hai tiếng rơi;
  rút thẻ = một dải lọc chạy 700 → 3400 Hz (giấy miết), cất thẻ thì chạy ngược
  và khẽ hơn.

  > `AudioContext` phải dựng **sau một cú bấm của người chơi** — trình duyệt
  > chặn tiếng tự phát. Nên dựng lười ở lần gọi đầu, và `resume()` mỗi lần phát.
  > Lượt bot chạy trước khi người chơi kịp bấm gì thì **đành im**, không nổ:
  > `san()` trả `null` và mọi hàm thoát sớm.
  >
  > Cùng cơ chế đó làm harness im lặng mà không cần sửa gì: node không có
  > `AudioContext` nên `ctx()` trả `null`. Bốn bộ test vẫn xanh nguyên.

  **Giọng đọc đến lượt** dùng Web Speech có sẵn: `speechSynthesis` + giọng
  `vi-*` nếu máy có cài (máy thử có *Microsoft An — Vietnamese*), không có thì
  để trình duyệt tự chọn, không có giọng nào thì im chứ không nổ.

  > `getVoices()` hay trả mảng **rỗng** ở lần gọi đầu — danh sách nạp bất đồng
  > bộ rồi bắn `voiceschanged`. Chốt giọng một lần lúc dựng là hỏng trên đúng
  > những máy nạp chậm, nên phải nghe sự kiện đó.
  >
  > `renderTurnBar()` chạy rất nhiều lần mỗi lượt, không có dấu `luotDaNoi` thì
  > giọng chồng lên nhau liên tục. Dấu ghép `turnNo + cur` vì **ra đôi** giữ
  > nguyên `cur` mà `turnNo` không tăng — đọc một lần là đủ.

  **NHẠC THẬT: bỏ file vào `public/nhac/`.** Nhạc tự sinh bị chê đúng — *"ba quả
  nghe sợ ma, còn sêm sêm nhau"*. Sai ba chỗ: toàn hợp âm ngân dài **không có
  giai điệu** (pad trôi lơ lửng là âm thanh phim kinh dị), hợp âm có quãng thứ
  và quãng 7, và cả ba cùng một tiếng cùng một kiểu đệm.

  Nên mở đường cho nhạc thật: chép file vào **`public/nhac/` hoặc `music/`**
  (ngang hàng `server.js`) là xong — `/api/nhac`
  đọc thư mục mỗi lần hỏi (thêm bài chỉ cần tải lại trang, khỏi khởi động lại
  server), tên file thành tên bài. Nhận `.mp3 .ogg .m4a .wav .webm .flac`.
  Bài từ thư mục **đứng trước** nhạc tự sinh trong danh sách.

  > Dùng thẳng `new Audio()` chứ không qua Web Audio: tự buộc phát dần nên bài
  > 4 MB không phải tải xong mới nghe được. Đổi lại là nó **không nằm trong
  > DOM**, không dò bằng `querySelector` được — nên có getter `SFX.dangPhat`
  > để kiểm tra từ ngoài.
  >
  > Nhạc YouTube/Spotify có bản quyền, tải về nhét vào game là vi phạm kể cả khi
  > không bán. Ghi chú trong `public/nhac/` liệt kê nguồn dùng được
  > (YouTube Audio Library, Incompetech, Free Music Archive, Pixabay, OpenGameArt).
  > Ba bài đang có là từ YouTube Audio Library và Kevin MacLeod.
  >
  > Chỉ bản chạy server mới đọc được thư mục này; bản artifact một-file vẫn chỉ
  > có nhạc tự sinh — nên **không bỏ** phần tự sinh đi.

  **Chịu được cả thư mục vài trăm bài.** Đo với **403 bài**: `/api/nhac` trả
  44 KB trong 11 ms — tầng server không phải lo. Nhưng **bảng chọn thì vỡ**:
  in hết ra là thân bảng cao **21.585 px, tức 37 màn hình**, cuộn mỏi tay không
  tới nơi. Giờ có ô tìm, chỉ hiện **tối đa 12 bài** khớp (bài đang phát luôn
  đứng đầu), và đếm "còn N bài nữa". Sau khi sửa: **1.340 px — 2,3 màn**.

  > Ô tìm phải **tự trả lại tiêu điểm** sau mỗi lần vẽ lại bảng, kèm vị trí con
  > trỏ. Không làm thì gõ được đúng một chữ rồi mất tiêu điểm.
  >
  > Với vài trăm bài thì `loop=true` là tra tấn, nên mặc định **hết bài nhảy
  > sang bài khác** (`onended`), có nút đổi sang lặp một bài. Còn đúng một bài
  > thì vẫn lặp — không còn lựa chọn nào khác.

  **Hai thư mục chứ không một**, vì chủ dự án bỏ 449 bài (1,6 GB) vào `music/`
  trước khi hỏi. Bắt chép sang `public/nhac/` là nhân đôi 1,6 GB cho không —
  nên `/api/nhac` đọc cả hai.

  > **Không lược bài trùng tên.** Bản đầu lọc trùng cho "gọn" — sai: hai file
  > cùng tên rất hay là **hai bản thu khác nhau** (live, cover, remix), lược đi
  > là ăn mất bài của người ta mà họ không biết. Giờ giữ hết, trùng tên thì máy
  > chủ gắn kèm `thuMuc` để bảng hiện `public/nhac/` hay `music/` mà phân biệt.
  > Kiểm bằng một file trùng tên thật: danh sách 452 → **453**, cả hai cùng
  > hiện, mỗi dòng gắn đúng thư mục.

  > `music/` nằm **ngoài** `public/` nên `serveStatic()` không với tới: phải có
  > nhánh `/music/` riêng, và nhánh đó phải tự chặn đi ngược ra ngoài thư mục
  > (`file.startsWith(goc)`) y như `serveStatic` — thiếu là hở đường đọc mọi file
  > trên máy. Đã kiểm: `/music/..%2F..%2Fserver.js` trả **404**, `.txt` cũng 404
  > (chỉ cho đúng mấy đuôi nhạc).

  Đo với thư viện thật 449 bài: `/api/nhac` trả **452 bài trong 15 ms**; tên có
  dấu ngoặc `( Angel - Yoonmirae.mp3` và tên tiếng Hàn `비투비 (BTOB` đều tải
  được (HTTP 200, ~4 MB mỗi bài).

  Thư mục nhạc bị chặn trong `.gitignore` (trừ file hướng dẫn): vài GB mà commit
  là repo phình vĩnh viễn, xoá đi phải viết lại toàn bộ lịch sử.

  **Nhạc tự sinh viết lại** cho đỡ u ám: giọng trưởng, có **giai điệu** thật
  (`giai[]` — thứ bản đầu thiếu hẳn), mỗi bài một tiếng và một nhịp riêng.
  *Dạo phố* (132 bpm, square, vòng I–V–vi–IV), *Chợ Tết* (116 bpm, ngũ cung đô),
  *Nhịp nhàng* (92 bpm, sine, rải hợp âm). Nốt giai điệu **nảy và tắt nhanh** —
  một nốt ngân dài là không khí lơ lửng, một chuỗi nốt ngắn mới là giai điệu.

  **Nhạc nền cũng tự sinh**, ba vòng lặp: *Thong thả* (70 bpm, chỉ pad + bè
  trầm), *Phố thị* (104 bpm, thêm nhịp gõ), *Căng thẳng* (96 bpm, hợp âm thứ).
  Lịch phát theo kiểu **nhìn trước**: mỗi 60ms xem có nhịp nào rơi vào 0,35s sắp
  tới thì đặt lịch trước cho nó. Đặt thẳng trong `setInterval` thì nhịp lệch theo
  độ trễ của trình duyệt, nghe vấp rõ.

  Nút **Âm thanh** ở thanh trên mở một bảng: ba công tắc (tiếng động / giọng đọc
  / nhạc nền) và danh sách nhạc — **danh sách chỉ hiện khi nhạc đang bật**, tắt
  rồi mà còn bày thì người chơi tưởng bấm vào là nghe được. Tất cả nhớ trong
  `localStorage` **theo máy**, nên cùng một phòng mỗi người nghe một bài khác
  nhau hoặc tắt hẳn, không ảnh hưởng ai.

  **BIÊN ĐỘ: `to` phải đặt cao hơn trực giác nhiều.** Bản đầu đặt `to` quanh
  0,05–0,12 vì tưởng đó là biên độ ra. Không phải: lọc dải chỉ giữ lại một dải
  hẹp của nhiễu trắng nên biên độ ra thấp hơn `to` cỡ **10–20 lần**. Đo bằng
  `OfflineAudioContext` (dựng lại đúng công thức rồi render, đọc đỉnh):

  | | Bản đầu | Sau khi cân |
  |---|---|---|
  | bước chân | −25,1 dBFS | −8,5 |
  | một hạt xúc xắc | −30,4 | (cả chùm) −4,3 |
  | rút thẻ | −35,0 | −6,7 |

  Nhạc mp3 thường ở **−14 dBFS**, nên tiếng động khẽ hơn nhạc 10–20 lần —
  người chơi phải mở gần hết cỡ cả game lẫn máy mới nghe thấy, đúng như báo.

  > Tăng biên độ thì phải thêm **bộ giới hạn** sau `tiengGain`: một cú tung xúc
  > xắc là 13 hạt chồng nhau, cộng lại dễ vượt 1 và vỡ tiếng. Ngưỡng −8 dB, tỉ
  > lệ 12:1, bắt trong 3 ms — chỉ ép khi chồng nhau, tiếng lẻ đi qua nguyên vẹn.
  >
  > Và phải cân **từng tiếng một**, không nhân chung một hệ số: lần đầu tăng
  > đồng loạt thì bước chân vẫn khẽ hơn xúc xắc 11 dB. Giờ cả năm tiếng nằm
  > trong khoảng −8,5 đến −4,3.

  Mặc định `volTieng` lên **0,85** (trước 0,7).

  **Âm lượng riêng cho từng loại**, cũng nhớ theo máy: tiếng động và nhạc mỗi
  loại đi qua một nút chỉnh âm riêng (`tiengGain`, `nhacGain`) nên chỉnh một chỗ
  là cả nhóm theo; giọng đọc thì đặt thẳng `utterance.volume`. Mặc định nhạc
  (45%) nhỏ hơn tiếng động (70%) — để bằng nhau thì nhạc át mất tiếng xúc xắc.

  > Thanh trượt **chỉ hiện khi loại đó đang bật**, cùng lý do với danh sách nhạc.
  > Và kéo thì **không dựng lại bảng** — dựng lại là mất tiêu điểm chuột giữa cú
  > kéo, thanh nhảy về đầu. Thả tay mới phát thử một tiếng để nghe to nhỏ thế nào.
  >
  > `nhacGain` làm hai việc: fade vào/ra lúc bật tắt **và** giữ âm lượng. Nên
  > fade phải ramp tới `volNhac` chứ không phải tới `1`, bằng không bật nhạc lên
  > là âm lượng tự nhảy về tối đa.

  Đo: *Thong thả* 6 nốt / 3s, *Phố thị* 11 nốt + 6 tiếng gõ / 3s, tắt nhạc →
  **0 nút nào được tạo** trong 2,5s. Giọng đọc ra đúng 3 câu cho 3 lượt dù
  `renderTurnBar()` bị gọi nhiều lần; tắt giọng → **0 câu**. Kéo ba thanh về
  30/20/55% thì API, `localStorage` và nhãn trên màn khớp nhau, và câu đọc ra
  mang đúng `volume: 0.55`.

  Đo trong trình duyệt thật (không nghe được thì đếm số nút âm thanh được lên
  lịch, bằng cách gài đếm vào `createBufferSource`/`createOscillator`): một lượt
  tung **6** sinh ra **19 nguồn nhiễu + 6 dao động** = 13 tiếng xúc xắc + 6 bước
  chân, đúng bằng số ô quân đi. Bấm tắt tiếng → **0 nút nào được tạo**.

  Và đo trên **máy ở xa** trong ván online hai tab: máy không tính lượt nghe được
  **24 nguồn + 11 dao động** cho cú tung 6+5=11 — tức 13 tiếng xúc xắc + **11
  bước chân**, khớp từng bước với máy bên kia. Hoạt ảnh quân đi và xúc xắc lăn ở
  máy xa đi qua `sync()` → `walkTo()` → `hop()` và `syncDice()` → `roll3d()`,
  vốn đã có sẵn; chỉ thẻ bài là thiếu, xem mục trên.

- **ĐIỆN THOẠI — ưu tiên NẰM NGANG.** Chủ dự án chốt: chơi khi xoay ngang, dựng
  thì kệ.

  **Nguyên nhân gốc là thiếu `<meta name="viewport">`.** Không có nó, điện thoại
  giả định trang rộng **980px** rồi thu cả trang nhỏ lại cho vừa: chữ bé tí, nút
  trôi ra ngoài màn, cuộn được cả hai chiều nên "lệch bên này bên nọ". Thiếu suốt
  dự án vì chưa ai mở bằng điện thoại. Thêm kèm `viewport-fit=cover` +
  `env(safe-area-inset-*)` để tai thỏ không che mất nút ở mép.

  > **Điện thoại nằm ngang là màn THẤP (844×390), không phải màn HẸP.** Mốc
  > `max-width:760px` không chạm tới nó — phải là
  > `@media (max-width:760px),(max-height:520px)`. Cũng vậy với `dtHep()` bên JS:
  > thiếu vế `innerHeight` là xoay ngang mất sạch phần tối ưu.

  Màn ngang **thừa bề ngang, thiếu chiều cao** — ngược hẳn màn dọc, nên xử lý
  khác hẳn:

  | | Dọc | Ngang |
  |---|---|---|
  | cửa sổ nổi | tấm trượt đáy | **cột bên phải** (ăn vào chỗ đang thừa) |
  | bảng | phủ hết màn | dạt phải |
  | ba thanh ngang | bình thường | bóp hết cỡ, cuộn ngang |
  | góc nhìn `ph` | .62 (từ trên xuống) | **1.05** (nghiêng, bàn dẹt theo khung) |
  | khoảng cách `r` | 31 | **27** (lại gần, bàn to hơn) |

  **FOV 42° của THREE là góc DỌC**, góc ngang = góc dọc × aspect. Trên khung dọc
  (aspect 0,68) góc ngang chỉ còn ~29° nên bàn cờ bị cắt cụt hai bên. `resize()`
  nới góc dọc để **giữ nguyên bề ngang nhìn thấy**, chặn 76° kẻo méo phối cảnh.

  > Ba con số camera **đo bằng mắt**, không tính ra được: `ph 1.12 + r 25` → bàn
  > to nhưng dẹt quá, trống mảng trên; thêm `tz −1.6` → hàng dưới bị thanh nút
  > che; `ph 1.05 + r 27` → vừa khung. Chụp lại mà xem, đừng chỉnh mò.
  >
  > Và phải **xoá khối `@media ... max-height:500px` cũ**: nó còn
  > `.float{height:min(76vh,320px)!important}`, đè lên `height:auto` của khối
  > mới nên cột bên phải chỉ cao 294px thay vì hết màn. Hai khối CSS cùng nhắm
  > một cảnh là bẫy — gộp làm một.

  Đo ở khung **840×387** (iframe, vì cửa sổ Chrome bị OS ghim cỡ — media query
  trong iframe dùng kích thước iframe nên mô phỏng đúng): ba thanh 44+39+45, bàn
  cờ 841×260, cột theo dõi 330×387 **cao hết màn**, bảng 420×355 dạt phải,
  **không tràn** (ép cuộn 500px thì `scrollX` vẫn 0).

  **CHẠM HAI NGÓN để phóng to / thu nhỏ bàn cờ.** Máy tính có con lăn chuột,
  điện thoại thì không — trước đây chỉ xoay được chứ không zoom được, chủ dự án
  báo đúng chỗ này. Giữ sổ các ngón đang chạm (`Map` theo `pointerId`): một ngón
  là xoay như cũ, hai ngón là zoom theo tỉ lệ khoảng cách giữa chúng.

  > Ba chỗ phải xử lý, thiếu cái nào cũng hỏng:
  > · ngón thứ hai chạm xuống thì **bỏ dở cú xoay đang làm**, bằng không bàn cờ
  >   vừa xoay vừa zoom loạn;
  > · nhấc một trong hai ngón thì **không tính là cú bấm** — không thì chụm hai
  >   ngón trên con xúc xắc là tung mất lượt;
  > · `touch-action:none` trên `#stage` (vốn đã có) chặn trình duyệt tự phóng cả
  >   trang.
  >
  > Thêm nút **+ / −** cạnh mấy nút xoay làm đường lui: cử chỉ hai ngón có thể
  > bị hệ điều hành nuốt (đa nhiệm trên iPad chẳng hạn), mà không có con lăn
  > chuột để thay thế.

  Đo bằng sự kiện pointer giả: xòe ra `r` 33 → **17** (lại gần), chụm vào →
  **56,67** (ra xa); một ngón kéo ngang thì `th` đổi mà `r` **giữ nguyên** —
  xoay không lẫn với zoom. Getter `B3.gocNhin` thêm để kiểm được từ ngoài.

- **CO THEO MÀN HÌNH.** Bàn cờ là thứ phải to nhất; mọi thứ khác là viền. Trên 27"
  thì thừa chỗ nên không ai để ý, nhưng 14" thì viền ăn hết. Đo thật ở khung nhìn
  **823×464** (14" ở độ phân giải cao, Windows phóng 150% — `devicePixelRatio 3.5`):

  | | Trước | Sau |
  |---|---|---|
  | Cửa sổ *Bảng theo dõi* | 356×452 — **43% bề ngang, 97% chiều cao** | 260×285, và **không tự mở** ở cỡ này |
  | *Nhật ký sổ sách* | 420×300 | 280×164 |
  | Bàn cờ (`#stage`) | 294px cao | **đủ khung, thấy trọn bàn** |

  Ba tầng:
  1. **`--ui` — một hệ số duy nhất, LIÊN TỤC, do JS đặt.** Áp cho mọi thứ đệm
     chữ: ba thanh ngang, thân cửa sổ nổi, thân bảng.

     `--ui = clamp(.62, min(w/1500, h/860), 1)`. Khung nhìn "chuẩn" 1500×860 là
     cỡ mà mọi con số px trong file được chọn cho. **Trần là 1** — to hơn bản
     thiết kế thì chữ bắt đầu nhảy ra khỏi ô.

     > **Đã sai hai lần ở đây, chép lại để khỏi quay vào vết cũ:**
     >
     > · **Bậc breakpoint `max-width`** — mọi con số đều là *đoán cỡ màn người
     >   chơi*, và đoán trượt: màn 14" của chủ dự án rơi đúng khe giữa hai bậc
     >   nên không bậc nào chạm tới.
     >
     > · **Chỉ co khi tràn hàng** — `coThanhNgang()` bản đầu lấy tỉ lệ
     >   `clientWidth/scrollWidth`, nên *vừa khít là để nguyên cỡ gốc*. Hệ quả:
     >   trên 14" nó chỉ chữa được tật gãy hàng chứ chữ không nhỏ đi, còn kéo
     >   sang 27" thì về zoom 1 = đúng cỡ thiết kế, tức **"to như trên 14"**.
     >   Không co giãn gì cả. Giờ hệ số màn hình là **nền**, còn phép đo tràn
     >   hàng chỉ hạ *thêm* từ nền đó xuống.

     Dùng `zoom` chứ không sửa từng cỡ chữ: một dòng co đều cả chữ, đệm, viền,
     khoảng cách — sửa tay trăm chỗ thì kiểu gì cũng rơi vài chỗ thành lệch nhau.

     **Áp cho TOÀN BỘ phần vỏ, không chừa cái nào:**

     ```css
     .float,.modal,#tip,#turnbar,#cardbar,
     .stage-hud,.stage-cam,.stage-pan,#lobby{zoom:var(--ui)}
     ```

     > `#lobby` là `position:fixed;inset:0`. Trong hệ toạ độ đã zoom thì khung
     > nhìn rộng `innerWidth/--ui`, `inset:0` trải hết chỗ đó rồi nhân lại với
     > `--ui` — vẫn phủ **đúng** khung nhìn. Đo lại: `823×464` tại `0,0`, khớp
     > `innerWidth×innerHeight`. Thẻ sảnh `620px → 384px` ở `--ui .62`.

     > Bản đầu chỉ zoom `.float-b` và `.m-b` (phần ruột), vì ba thứ `.float`,
     > `.modal` dạng *aside* và `#tip` đều được JS đặt `left/top/width` bằng px —
     > zoom lên cái khung là toạ độ kéo thả lệch đúng bằng hệ số. **Né cho an
     > toàn hoá ra là bỏ dở**: đầu trang cửa sổ nổi, chip *VÒNG*, dòng *kéo để
     > xoay*, cụm nút di chuyển bàn cờ, thanh *đến lượt ai* — tất cả vẫn to
     > nguyên, đúng như chủ dự án chỉ ra.
     >
     > Cách giải đúng mà rẻ: **`WIN`/`asidePos` vẫn giữ px của KHUNG NHÌN** (cùng
     > hệ với `clientX` lúc kéo và `innerWidth` lúc kẹp), chỉ **chia cho `--ui`
     > đúng lúc ghi vào `style`**. Ba chỗ ghi, ba phép chia, không đụng gì tới
     > phần tính toán. Đo lại bằng sự kiện pointer giả ở `--ui .62`: kéo cửa sổ
     > lệch **0,0**; kéo tay nắm góc ra 60×50 thì khung to thêm **đúng 60×50**.
     >
     > `#tip` còn phải đổi `offsetWidth` → `getBoundingClientRect().width`:
     > `offsetWidth` không đảm bảo trả cỡ *thấy được* của phần tử đang zoom, mà
     > chỗ đó cần so với khung bàn cờ.

     **Cỡ nhỏ nhất của cửa sổ nổi cũng phải đi theo `--ui`.** Ghim `260×150`
     cứng thì ở `--ui .62` người chơi thu hết cỡ vẫn thấy *"dài ngang"* — ruột
     đã co 62% mà khung vẫn không được phép hẹp hơn 260px. Giờ là
     `260×150 × --ui`, tức **161×93** ở `.62` và **không đổi** ở `1`. Ngưỡng
     tính lại mỗi lần kéo chứ không chốt lúc nối sự kiện, vì `--ui` đổi khi
     người chơi chỉnh ô *Cỡ* hoặc đổi cỡ cửa sổ trình duyệt.

     Tay nắm co giãn cũng phải to lên (`9px → 13px`, góc `20 → 24`): chúng nằm
     trong `.float` nên **co theo `--ui`** — 9px ở `.62` chỉ còn 5,6px thật,
     không ai bấm trúng. Hai cạnh bên và cạnh dưới trước đây không có dấu gì,
     giờ sáng lên khi rê chuột vào và có `title` nói rõ kéo được.

     `.modal` thêm `max-height:calc((100vh - 32px)/var(--ui))`: `100vh` bên trong
     một phần tử đang zoom cũng bị nhân theo, không chia lại thì bảng chỉ còn cao
     được `--ui` phần khung nhìn.

     **Và phải cho chỉnh tay.** Trình duyệt **không nói được màn to bao nhiêu
     inch**: `innerWidth` chỉ là số CSS px, mà một CSS px trên 27" 1080p to gấp
     đôi trên 14" retina phóng 200%. Tự động chỉ đoán được tới đó. Nên có ô
     **Cỡ** ở thanh trên: *Tự động / 100% / 90% / 80% / 70%*, nhớ trong
     `localStorage` **theo máy** chứ không theo ván — cùng một phòng có người
     ngồi 14" người ngồi 27".

     > **Chỉ zoom PHẦN RUỘT** (`.float-b`, `.m-b`). `.float` và bảng dạng *aside*
     > đều được JS đặt `left/top/width` bằng px; `zoom` lên cái khung là toạ độ kéo
     > thả lệch đúng bằng hệ số — kéo một cái là cửa sổ nhảy.

  2. **Màn thấp** (`max-height:760px` và `620px`) bóp ba thanh ngang. `#stage` là
     `flex:1 1 auto` nên bóp viền bao nhiêu, bàn cờ nở ra bấy nhiêu. Ở bậc 620px
     giấu luôn dòng gợi ý trong `.actionbar`: `flex-wrap` đẩy nó xuống dòng hai là
     thanh đó cao thêm ~26px, mà câu đó đọc một lần là thuộc.

  3. **Ba thanh ngang TỰ ĐO rồi tự co** — `coThanhNgang()`. Hai bậc `--ui` ở trên
     vẫn là **đoán**: bề ngang một thanh cần bao nhiêu thì tuỳ số nút đang hiện
     (ván online giấu bớt), độ dài chữ, và cỡ chữ mặc định của trình duyệt —
     không ghim trước được bằng một con số `max-width`. Màn 14" của chủ dự án là
     bằng chứng: **nhãn nút gãy làm hai dòng** (*"Hiện bảng"* thành hai hàng) nên
     thanh cao gấp đôi, mà cả ba bậc breakpoint đặt trước đó đều trượt.

     Cách đo: tạm bỏ `flex-wrap` cho thanh tràn ra, đọc `scrollWidth` — đó là bề
     ngang thật cần cho một hàng — rồi đặt `zoom` theo tỉ lệ còn thiếu.

     > Hai cái bẫy, cả hai đều **chỉ lộ ra khi đo trong trình duyệt thật**:
     >
     > · **Thiếu `white-space:nowrap` thì không đo được gì.** Mục flex co lại cho
     >   vừa khung thay vì tràn ra, nên `scrollWidth` luôn đúng bằng `clientWidth`
     >   và tỉ lệ luôn ra 1. Có `nowrap` thì bề rộng tối thiểu của một nút đúng
     >   bằng nhãn của nó, thanh mới tràn thật. `.hint` cố ý để ngoài: đó là câu
     >   dài, phải cho xuống dòng.
     >
     > · **Tính một phát là không đủ.** `scrollWidth` làm tròn về số nguyên nên
     >   tỉ lệ ra *vừa khớp*, mà vừa khớp thì lệch nửa pixel là gãy hàng. Đo ở
     >   1000px: tỉ lệ ra `.948` mà thanh vẫn cao **60px** — vẫn hai hàng. Nên sau
     >   khi đặt zoom phải **kiểm lại chiều cao**, còn gãy thì hạ thêm 3% một
     >   nhịp, tối đa 12 nhịp, sàn `.62` (dưới nữa thì chữ không đọc nổi).

     Đo lại sau khi sửa, ở khung nhìn 823×464 — bậc thang liền và đơn điệu:

     | Bề ngang | zoom | Cao |
     |---|---|---|
     | ≥ 1100px | 1 | 40px |
     | 1000px | .923 | 37px |
     | 823px | .755 | **30px** |
     | 700px | .637 | 26px |
     | 600px | .62 (sàn) | 40px — chịu gãy hai hàng, đổi lại chữ còn đọc được |

     Ba thanh cộng lại **171px → 111px**, bàn cờ **294px → 353px**.

     Gọi ở cuối `renderBar()` và lúc đổi cỡ cửa sổ, có **dấu** (`innerWidth` +
     độ dài chữ của ba thanh) để bỏ qua khi chưa có gì đổi — `renderBar()` chạy
     rất nhiều lần một lượt, mà mỗi lần đo là ép trình duyệt tính lại bố cục.
     Đo hụt (bố cục chưa dựng xong, hoặc DOM giả của harness) thì **không ghi
     dấu**, để lần gọi sau còn đo lại.

  4. **`WIN_DEF` theo tỉ lệ khung nhìn**, không ghim `356×560`. Chặn trên giữ
     nguyên số cũ nên **màn to giữ nguyên cỡ**: tính lại ở 2560×1330 thì `w`, `h`,
     `x` của cả hai cửa sổ ra **đúng** giá trị cũ.

     Riêng `y` có đổi, và đó là **sửa chứ không phải đổi**: mép trên/dưới giờ
     **đo từ DOM** (`.tape`, `.actionbar`) chứ không ghim `64px`. `.float` là
     `z-index:30` còn `.masthead` là `8`, nên cửa sổ nổi nằm đè lên thanh nút.
     Ở 2560×1330: `railwin.y` 64 → **106** (64px là đang đè lên thanh tape),
     `logwin.y` 970 → **949** (lùi lên khỏi `.actionbar`). Màn hẹp thì thanh nút
     xuống hai dòng và bị che mất nửa chữ — thấy tận mắt lúc chụp màn, sửa xong
     chụp lại mới hết.

- **MÁY ĐANG TÍNH LƯỢT LÀ CHỦ CỦA `S`.** Lỗi nặng nhất gặp khi chơi online thật:
  bốc thẻ *"Đi thẳng tới Thái Nguyên"*, nhưng quân **đứng yên ở ô Cơ Hội**, không
  có quyền xây, bấm *Kết thúc lượt* vẫn ở đó, vòng sau tung xuất phát từ ô cũ —
  nguyên cái hiệu lực của lá thẻ bị nuốt.

  Cơ chế: `pushState()` **đoán** số `seq` nó sắp được cấp
  (`pushSeq = roomDoc.seq + 1`) rồi ghi luôn `appliedSeq = pushSeq` để khỏi áp
  lại gói của chính mình. Đoán đó đúng ở **bản artifact** (ghi thẳng vào db nên
  `seq` lưu đúng số mình ghi) nhưng **sai ở bản server**: `/api/state` tự cấp
  `r.seq = r.seq + 1` và **bỏ hẳn `seq` client gửi lên**. Một lượt có nhiều cú
  đẩy (sau khi tung, trong `step()`, lúc bốc thẻ, lúc hết lượt) cách nhau cạnh
  hoạt ảnh ~1s. Đẩy hai lần trước khi ghé đầu tiên về là server đã ở `N+2` mà
  client vẫn tưởng `N+1` → đợt ghé sau bị coi là *"của người khác"* →
  `S = doc.snap` **đè ảnh cũ của chính mình lên state mới**, cuốn sạch mọi thứ
  vừa làm trong lượt.

  Sửa ở hai lớp:
  - `turnDriver` — cùng ý với `aucDriver` đã có, nhưng cho cả lượt đi: máy đang
    tính lượt thì `applyRoom()` **không thay `S`**. Bật/tắt bằng `try/finally`
    bọc quanh `takeTurn()`, **không** đặt trong `endTurnPhase()`: `takeTurn()` nổ
    giữa đường là cờ treo mãi, máy đó thành điểm chết không nhận state của ai nữa.
  - `pushState()` nhận lại **`seq` thật** từ phản hồi của server (`post()` giờ trả
    nguyên gói JSON thay vì `true`) nên không phải đoán nữa.

  Phép kiểm trong `sim_net.cjs` khoá cả hai chiều: ảnh cũ **không** đè được khi
  đang tính lượt, mà hết lượt thì **phải** nhận lại state của người khác — chặn
  quá rộng cũng là lỗi. Nó bật cờ thủ công chứ không gọi `takeTurn()`, vì harness
  đó để `requestAnimationFrame` là hàm rỗng nên `roll3d()` treo mãi (cùng lý do
  `sim_dice.cjs` phải tách khỏi `sim3d.cjs`).

- **three.js lấy từ chính server, không qua CDN.** Triệu chứng: cùng một phòng mà
  **máy này có hoạt ảnh, máy kia không** — quân cờ nhảy thẳng sang ô mới, xúc xắc
  không lăn. Chẳng liên quan máy khỏe hay yếu: `src/ty-phu-don-bay.html` nạp
  three.js từ `cdnjs.cloudflare.com` (bản artifact buộc phải vậy, không có chỗ để
  file). CDN bị chặn — mạng trường, DNS lọc, chặn quảng cáo — là
  `typeof THREE === "undefined"` → `B3.ready = false` → mất sạch hoạt ảnh. Giờ
  `mkclient.py` đổi thẻ script sang `three.min.js` và file đó nằm trong `public/`
  (copy từ `tools/three.min.js`, **đúng r128** như URL đang ghim — kiểm bằng
  `THREE.REVISION`). Cùng gốc với trang nên trang mở được là nó chắc chắn tải.

  > Máy nào mất hoạt ảnh sẽ có **dải chữ ngay trên bàn cờ**: *"Không tải được thư
  > viện 3D"* hoặc *"Không khởi tạo được WebGL"*. Thấy dải thứ hai thì là
  > tăng tốc phần cứng đang tắt trong Chrome, không phải chuyện CDN.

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

  Đổi này còn kéo theo một lỗi nằm im khá lâu: **bốc ra bot đi đầu thì bàn cờ
  đứng im vĩnh viễn**. Chỗ duy nhất tự gọi `takeTurn()` cho bot là dòng cuối
  `nextTurn()`, mà ván vừa dựng thì chưa ai gọi `nextTurn()` lần nào; còn
  `renderBar()` chỉ bật xúc xắc khi `S.cur===myId` nên người thật cũng không
  bấm thay được. Không nút nào cứu được ngoài *Game mới*, rồi lại 2/3 khả năng
  treo tiếp (3 người, 2 bot). Chế độ *Với bot* là nơi gặp nhiều nhất vì ở đó
  lúc nào cũng có bot.

  Sửa bằng `kickBotMoMan()` — "cú đá mở màn", hẹn `takeTurn()` sau 520ms đúng
  nhịp của `nextTurn()`. Ba điểm cần nhớ:
  - Mọi chỗ dựng lại ván chơi-với-bot đi qua **`newLocalGame()`** (gộp
    `newGame` + `rebuildPawns` + `renderAll` + cú đá) để lần sau không ai quên
    một call site. Hiện có 4: *Game mới*, chuyển sang chế độ *Với bot*, đổi số
    vòng, đổi số người.
  - Ván online thì **chỉ chủ phòng đá** (`botMoMan()` hỏi `amHost()`), kẻo mọi
    máy cùng chạy lượt của bot rồi đẩy chồng lên nhau.
  - Cả 4 harness đều **tự lái lượt** nên không được đá: `ui.mjs`/`run.mjs` nạp
    `sim.mjs` không có `window`, còn `sim3d`/`sim_dice`/`sim_net` dựng `window`
    giả nên phải tự khai **`window.tuLaiLuot = true`**. Bỏ cờ đó ra là
    `sim_dice.cjs` đỏ ở phép kiểm "state báo có cú tung mới thì máy này lăn
    lại" — và chỉ đỏ **2/3 số lần chạy**, đúng xác suất bốc được bot đi đầu,
    kiểu đỏ rất mất thời gian truy. Phần quyết định tách riêng ra `botMoMan()`
    để test gọi được mà không cần `window`.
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

Toàn bộ hiện **xanh** (40 + 240 ván + 28 + 19 + 24 + 18). `build.cjs` phải chạy
lại mỗi khi sửa file gốc.

**Bảng *Quản lý tài sản* phải tự đẩy state.** Xây / bán / thế chấp / giải chấp
/ vay / trả nợ trong bảng đó đều đổi state dùng chung, mà các handler chỉ gọi
`renderAll(); draw();` — **không đẩy**. Ván online thì chỉ máy vừa bấm biết, máy
kia vẫn thấy đất trống cho tới khi có cú đẩy khác đi kèm (thường là lúc bấm
*Kết thúc lượt*), và nếu có cú đẩy từ máy khác chen vào trước thì căn nhà vừa
xây **biến mất cùng với tiền đã trả**. Giờ cả 7 handler đi qua một chỗ
`xong() = renderAll() + pushLater() + draw()`; `pushLater()` tự là việc không ở
chế độ chơi-với-bot nên không ảnh hưởng bản một mình.

> Chỗ này **harness chưa kiểm được**: `document.querySelectorAll` của DOM giả
> trả `[]` nên không bấm được nút trong bảng (các nút ấy tìm bằng
> `document.querySelectorAll("[data-b]")`). Muốn khoá lại bằng test thì phải cho
> DOM giả của `sim_net.cjs` một `document.querySelectorAll` đọc được `innerHTML`
> của modal — phần tử giả đã có hàm đó rồi, chỉ thiếu ở cấp `document`.

**Cái harness không với tới được**: nó không có DOM nên không chứng minh được
là các call site *có gọi* `newLocalGame()`/`kickBotMoMan()` — `ui.mjs` chỉ kiểm
được phần quyết định và phần chạy. Chỗ đó phải mở trình duyệt thật mà xem. Cách
đo nhanh, dán vào console (`S`, `newGame`, `newLocalGame` đều nằm ở scope của
script nên gọi thẳng được):

```js
MODE="local";                       // ?room= trong URL sẽ bật chế độ online
let n=0; while(n++<30){ newLocalGame(); if(S.players[S.cur].bot) break; }
const ten=S.players[S.cur].name;
setTimeout(()=>console.log(ten,"mở màn · rollNo",S.rollNo,"· pos",
  S.players.map(p=>p.pos)), 3500);   // rollNo phải thành 1, quân phải rời ô 0
```

Thay `newLocalGame()` bằng `newGame(); B3.rebuildPawns(); renderAll();` là dựng
lại đúng đường cũ: `rollNo` đứng ở 0, cả ba quân ở ô 0, xúc xắc không bấm được.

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

**Lần hai, y hệt: thiếu `document.querySelector`.** `WIN_DEF` đo mép hai thanh
ngang qua `document.querySelector(".tape" / ".actionbar")` để cửa sổ nổi không đè
lên chúng — ba harness có `window` giả lập tức `TypeError: not a function`.
Trình duyệt thật luôn có hàm này. Đã thêm vào cả bốn, và **trả về thẻ có
`getBoundingClientRect` dùng được chứ không trả proxy**: proxy thì
`Math.round(proxy.bottom)` ra `NaN`, test vẫn xanh mà cửa sổ đặt ở `NaNpx` —
kiểu hỏng còn khó tìm hơn là đỏ thẳng.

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

1. ~~**Chưa ai thực sự chơi thử online.**~~ Đã chơi thật, và nó lôi ra hai lỗi mà
   không phép kiểm nào bắt được: **ảnh cũ đè lên máy đang tính lượt** (xem mục 5)
   và **CDN three.js bị chặn ở một số máy** nên mất sạch hoạt ảnh. Cả hai đã sửa
   và đã khoá lại. Bài học: ba thứ chỉ lộ ra khi chơi thật là **độ trễ mạng**,
   **thứ bị chặn ở máy người khác**, và **nhịp bấm của người thật**.
2. **Xem được bằng mắt rồi.** Giờ có browser tools: mở thẳng `localhost:3000`,
   `resize_window`, đo `getBoundingClientRect` và chụp màn. Dùng ngay lần đầu đã
   thấy lỗi mà mọi phép kiểm đều bỏ qua — xem **Co theo màn hình** ở mục 5.

   Còn lại chưa soi: góc camera mặc định khi 8 người, nhà/biệt thự có đè chữ
   trên ô không, xúc xắc rơi giữa bàn có đè chữ mặt nỉ không. Chữ giữa bàn giờ là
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
