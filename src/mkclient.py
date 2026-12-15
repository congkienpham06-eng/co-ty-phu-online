# -*- coding: utf-8 -*-
"""Sinh public/index.html cho server: lấy game hiện tại, thay tầng mạng
   từ db-của-artifact sang long-poll + HTTP POST. Phần game không đổi."""
import io, os, re, sys

SRC = "ty-phu-don-bay.html"
OUT = os.path.join("..", "public", "index.html")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
s = io.open(SRC, encoding="utf-8").read()

# ---- cắt đúng khối NET cũ, thay bằng adapter long-poll ----
a = s.index("/* ====================== TẦNG MẠNG ======================")
b = s.index("/* ====================== SẢNH CHỜ ======================")

NEW_NET = r'''/* ====================== TẦNG MẠNG (SERVER RIÊNG) ======================
   Cùng giao diện hàm với bản chạy trên artifact, nên phần game bên dưới
   không biết nó đang nói chuyện với db hay với server của mình.

   Long-poll để nhận, POST để gửi. */
const NET = (() => {
  let cid = null, onRoom = () => {}, onSeats = () => {};
  let room = "", lastErr = "", mySeatIdx = -1;
  let writing = Promise.resolve();

  function makeCid(){
    try{
      let v = localStorage.getItem("ctp-cid");
      if(!v){ v = "c-" + Math.random().toString(36).slice(2,10) + Date.now().toString(36);
              localStorage.setItem("ctp-cid", v); }
      return v;
    }catch(_){ return "c-" + Math.random().toString(36).slice(2,12); }
  }
  /** mã phòng lấy từ ?room= trên URL, không có thì sinh mới và ghi vào URL */
  function roomCode(){
    const u = new URL(location.href);
    let c = (u.searchParams.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);
    if(!c){
      const AZ = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // bỏ I,O,0,1 cho dễ đọc
      c = Array.from({length:4}, () => AZ[Math.random()*AZ.length|0]).join("");
      u.searchParams.set("room", c);
      history.replaceState(null, "", u);
    }
    return c;
  }

  async function init(){
    if(typeof fetch === "undefined") return "noenv";
    cid = makeCid();
    room = roomCode();
    try{
      const r = await fetch("/api/ping", {cache:"no-store"});
      if(!r.ok) return "nosrv";
      await r.json();
    }catch(_){ return "nosrv"; }
    return "ok";
  }

  function post(route, body){
    writing = writing.then(async () => {
      try{
        const r = await fetch("/api/" + route, {
          method: "POST",
          headers: {"content-type": "application/json"},
          body: JSON.stringify({ room, cid, ...body }),
        });
        const j = await r.json().catch(() => ({}));
        if(!r.ok){ lastErr = j.error || ("HTTP " + r.status); return false; }
        lastErr = "";
        if(j.seat != null) mySeatIdx = j.seat;
        return j;              // trả nguyên gói: pushState() cần j.seq thật
      }catch(e){ lastErr = (e && e.message) || "mất kết nối"; return false; }
    });
    return writing;
  }

  /* Long-poll thay cho SSE: đo thực tế thì Cloudflare Tunnel đệm luồng SSE
     lại, mở được mà dữ liệu không tới. Long-poll là request/response thường
     nên xuyên được mọi proxy, mà vẫn gần như tức thì. */
  let polling = false, rev = -1, backoff = 1000;
  function subscribe(roomFn, seatsFn){
    onRoom = roomFn || onRoom;
    onSeats = seatsFn || onSeats;
    if(polling) return;
    polling = true;
    loop();
  }
  async function loop(){
    while(polling){
      try{
        const r = await fetch("/api/room?room=" + encodeURIComponent(room)
                              + "&since=" + rev, {cache:"no-store"});
        if(!r.ok){ throw new Error("HTTP " + r.status); }
        const d = await r.json();
        backoff = 1000; lastErr = "";
        if(d && typeof d.rev === "number") rev = d.rev;
        if(d && !d.idle){
          // ghế của server là mảng liền; đổi sang dạng có .slot và .uid
          const seats = (d.seats || []).map((s,i) => ({ slot:i, uid:s.cid, name:s.name,
                                                        color:s.color, shape:s.shape }));
          onSeats(seats, null);
          onRoom({ phase: d.phase, seats, snap: d.snap, seq: d.seq }, null);
        }
      }catch(e){
        lastErr = "mất kết nối, đang thử lại…";
        try{ onSeats(seatList, null); }catch(_){}
        await new Promise(r => setTimeout(r, backoff));
        backoff = Math.min(backoff * 2, 8000);     // lùi dần, đừng dội server
      }
    }
  }

  const claimSeat = (i, info) => post("join", { name:info.name, color:info.color, shape:info.shape });
  const releaseSeat = () => post("leave", {});
  // chu ky chung voi ban artifact: (slot, uid). Ban nay chi can uid.
  const kickSeat = (slot, uid) => post("kick", { ai: uid });
  function push(body){
    if(body && body.phase === "lobby") return post("lobby", {});
    if(body && body.seq === 1 && body.phase === "playing") return post("start", { snap: body.snap });
    return post("state", { snap: body && body.snap });
  }
  return {
    init, claimSeat, releaseSeat, kickSeat, push, subscribe,
    get uid(){ return cid; },
    get suggestedName(){ try{ return localStorage.getItem("ctp-name") || ""; }catch(_){ return ""; } },
    get ready(){ return !!cid; },
    get lastError(){ return lastErr; },
    get room(){ return room; },
    rememberName(n){ try{ localStorage.setItem("ctp-name", n); }catch(_){} },
  };
})();

'''
s = s[:a] + NEW_NET + s[b:]

# ---- bỏ nút chế độ "Với bot/Với bạn": trên server thì online là mặc định ----
# ---- three.js lấy từ CHÍNH SERVER này, không qua CDN ----
# Bản artifact bắt buộc dùng CDN (không có chỗ để file). Bản server thì có:
# public/three.min.js, đúng r128 như URL đang ghim. CDN bị chặn (mạng trường,
# DNS lọc, chặn quảng cáo) là `typeof THREE==="undefined"` -> B3.ready=false ->
# **máy đó mất sạch hoạt ảnh**: quân cờ nhảy thẳng sang ô mới, xúc xắc không
# lăn. Cùng một phòng mà máy này có máy kia không, chẳng liên quan máy khỏe
# hay yếu. Lấy cùng gốc với trang thì trang mở được là file này chắc chắn tải.
# Bản gốc giờ nạp ../public/three.min.js TRƯỚC rồi mới lui về CDN, kèm một
# khối báo lỗi ra màn hình khi cả hai đường đều hỏng. Bản server thì
# three.min.js nằm ngay cạnh index.html và luôn có, nên cắt gọn cả khối đó về
# đúng một thẻ.
#
# Neo bằng CẢ THẺ '<script data-three-check>' chứ không bằng mỗi tên thuộc
# tính: ghi chú trong bản gốc có nhắc tên hai thuộc tính ấy, nên tìm theo tên
# trơn là trúng vào comment -> điểm cắt nhảy về TRƯỚC khối, chỉ thay được đúng
# cái thẻ đầu, còn nguyên đường lui CDN trong bản server. Đã mắc một lần.
_i = s.index('<!-- three.js')
_j = s.index('</script>', s.index('<script data-three-check>')) + len('</script>')
_note = ('<!-- three.js lấy từ CHÍNH server này, không qua CDN: trang mở được thì '
         'file này chắc chắn tải được.' + chr(10) +
         '     Vì sao phải thế, và đường lui cho bản mở bằng file:// — xem bản gốc '
         'src/ty-phu-don-bay.html. -->' + chr(10))
s = s[:_i] + _note + '<script src="three.min.js"></script>' + s[_j:]

s = s.replace('<button class="segb on" id="mLocal">Với bot</button>',
              '<button class="segb" id="mLocal">Với bot</button>')
s = s.replace('<button class="segb" id="mOnline">Với bạn</button>',
              '<button class="segb on" id="mOnline">Với bạn</button>')

# ---- khởi động: vào thẳng chế độ online, và nhớ tên ----
old_boot = """(async()=>{
  const r=await NET.init();
  $("mOnline").disabled=false;
  $("mOnline").title = r==="ok" ? "Chơi cùng bạn bè qua link"
    : "Không kết nối được (" + r + ") — cần đăng nhập và có quyền ghi";
})();"""
new_boot = """(async()=>{
  const r=await NET.init();
  $("mOnline").disabled=false;
  if(r==="ok"){ setMode("online"); }
  else {
    $("mOnline").disabled=true;
    $("mOnline").title="Không gọi được server ("+r+")";
  }
})();"""
assert s.count(old_boot) == 1, "boot anchor: %d" % s.count(old_boot)
s = s.replace(old_boot, new_boot)

# ---- sảnh chờ: hiện mã phòng + link mời ----
old_h = """      <div class="lob-h">
        <div>
          <h2>Sảnh chờ</h2>
          <p>Nhập tên, chọn màu và kiểu quân. Gửi link trang này cho bạn bè là họ vào cùng phòng.</p>
        </div>"""
new_h = """      <div class="lob-h">
        <div>
          <h2>Sảnh chờ &middot; phòng <span class="rcode">${esc(NET.room)}</span></h2>
          <p>Nhập tên, chọn màu và kiểu quân. Gửi link dưới đây cho bạn bè là họ vào đúng phòng này.</p>
          <div class="invite"><input id="lobLink" readonly value="${esc(location.href)}">
            <button class="btn sec" id="lobCopy">Chép link</button></div>
        </div>"""
assert s.count(old_h) == 1, "lobby header anchor"
s = s.replace(old_h, new_h)

s = s.replace("""  $("lobBack").onclick = () => setMode("local");""",
"""  const cp = $("lobCopy");
  if(cp) cp.onclick = async () => {
    try{ await navigator.clipboard.writeText(location.href); netNote = "Đã chép link."; }
    catch(_){ netNote = "Không chép được — bạn tự chọn rồi copy ô link nhé."; }
    renderLobby();
  };
  $("lobBack").onclick = () => setMode("local");""")

# nho ten de lan sau khong phai nhap lai
s = s.replace("""  pick.name = nm.slice(0, 14);
  netNote = "Đang vào ghế…"; renderLobby();""",
"""  pick.name = nm.slice(0, 14);
  if(NET.rememberName) NET.rememberName(pick.name);
  netNote = "Đang vào ghế…"; renderLobby();""")

# join tren server tu tim ghe, khong can vong lap 8 cho
s = s.replace("""  for(let i = 0; i < 8; i++){
    if(seatList[i]) continue;
    if(await NET.claimSeat(i, pick)){ netNote = ""; renderLobby(); return; }
  }
  netNote = "Không vào được ghế nào" + (NET.lastError ? " (" + NET.lastError + ")" : "")
          + ". Phòng đầy hoặc bạn không có quyền ghi.";
  renderLobby();""",
"""  if(await NET.claimSeat(0, pick)){ netNote = ""; renderLobby(); return; }
  netNote = "Không vào được ghế" + (NET.lastError ? " — " + NET.lastError : "") + ".";
  renderLobby();""")

# ---- CSS cho mã phòng + ô link mời ----
s = s.replace(""".lob-h h2{font-family:var(--disp);font-size:26px;font-weight:700;margin:0;line-height:1}""",
""".lob-h h2{font-family:var(--disp);font-size:26px;font-weight:700;margin:0;line-height:1.1}
.rcode{font-family:var(--mono);font-size:22px;letter-spacing:.1em;color:var(--brand)}
.invite{display:flex;gap:7px;margin-top:11px;max-width:420px}
.invite input{font:inherit;font-family:var(--mono);font-size:12px;flex:1;min-width:0;
  color:var(--ink-2);background:var(--panel-2);border:1px solid var(--rule);
  border-radius:3px;padding:7px 9px}
.invite .btn{padding:7px 12px;font-size:12.5px;white-space:nowrap}""")

io.open(OUT, "w", encoding="utf-8", newline="").write(s)
sys.stdout.write("public/index.html: %.1f KB\n" % (len(s) / 1024))
