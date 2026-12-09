/* ===================================================================
   Cờ Tỷ Phú Đòn Bẩy — server phòng chơi
   KHÔNG dùng thư viện ngoài: chỉ module có sẵn của Node.
   Không cần npm install, deploy chỗ nào cũng chạy.

   Giao thức: LONG-POLLING + POST.
   Ban đầu dùng SSE, nhưng đo thực tế thì Cloudflare Tunnel đệm luồng
   lại — SSE mở được (HTTP 200) mà dữ liệu không bao giờ tới, kể cả khi
   đã gửi 2KB đệm đầu và đặt x-accel-buffering. Long-poll là
   request/response thường nên không proxy nào đệm được, vẫn cập nhật
   gần như tức thì, mà game đánh theo lượt thì không cần hơn.
   =================================================================== */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, "public");
const ROOM_TTL = 1000 * 60 * 60 * 3;   // phòng im 3 tiếng thì xoá
const MAX_BODY = 400 * 1024;           // chặn gói quá lớn
const POLL_MS = 25000;                 // treo long-poll tối đa 25s

/** rooms: code -> { phase, seats[], snap, seq, rev, at, waiters[] }
    seq = phiên bản BÀN CỜ   |   rev = phiên bản MỌI THỨ (kể cả ghế) */
const rooms = new Map();

const now = () => Date.now();
function getRoom(code, make) {
  let r = rooms.get(code);
  if (!r && make) {
    r = { phase: "lobby", seats: [], snap: null, seq: 0, rev: 1, at: now(), waiters: [] };
    rooms.set(code, r);
  }
  if (r) r.at = now();
  return r;
}
const pub = r => ({ phase: r.phase, seats: r.seats, snap: r.snap, seq: r.seq, rev: r.rev });

/** có thay đổi: tăng rev rồi trả lời ngay cho mọi client đang treo */
function bump(code) {
  const r = rooms.get(code);
  if (!r) return;
  r.rev++;
  const body = JSON.stringify(pub(r));
  const list = r.waiters; r.waiters = [];
  for (const w of list) {
    clearTimeout(w.timer);
    try { json(w.res, 200, body, true); } catch (_) {}
  }
}

/* ---------- tiện ích HTTP ---------- */
function json(res, code, body, raw) {
  const s = raw ? body : JSON.stringify(body);
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*",
  });
  res.end(s);
}
function readBody(req, cb) {
  let n = 0;
  const parts = [];
  req.on("data", c => {
    n += c.length;
    if (n > MAX_BODY) { req.destroy(); return; }
    parts.push(c);
  });
  req.on("end", () => {
    try { cb(JSON.parse(Buffer.concat(parts).toString("utf8") || "{}")); }
    catch (_) { cb(null); }
  });
  req.on("error", () => cb(null));
}
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".webmanifest": "application/manifest+json" };

function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath.split("?")[0]);
  if (rel === "/" || rel === "") rel = "/index.html";
  // chặn đi ngược ra ngoài thư mục public
  const file = path.join(PUBLIC, path.normalize(rel).replace(/^([/\\])+/, ""));
  if (!file.startsWith(PUBLIC)) { json(res, 403, { error: "forbidden" }); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { json(res, 404, { error: "not_found" }); return; }
    res.writeHead(200, {
      "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "cache-control": "no-cache",
    });
    res.end(buf);
  });
}

/* ---------- ai được ghi trạng thái ---------- */
/** Server tự kiểm quyền đi lượt. Không phải bảo mật tuyệt đối nhưng
    chặn được kiểu gian lận dễ nhất: đi khi chưa đến lượt mình. */
function mayPush(r, cid) {
  if (r.phase !== "playing") return false;
  if (!r.snap) return true;                       // gói đầu của ván
  // Hai người được đẩy: người tới lượt ĐI, và — khi đang có phiên đấu giá —
  // người tới lượt RA GIÁ. Thiếu vế sau thì người chơi ở máy khác không đấu
  // giá được, chỉ ngồi xem bot tranh nhau.
  const duoc = [r.snap.cur];
  if (r.snap.auc && r.snap.auc.turn != null) duoc.push(r.snap.auc.turn);
  for (const k of duoc) {
    const seat = r.seats[k];
    if (!seat) return true;                       // ghế trống (phá sản) hoặc bot
    if (seat.cid === cid) return true;
  }
  return false;
}
const isHost = (r, cid) => r.seats.length > 0 && r.seats[0].cid === cid;

/* ---------- định tuyến ---------- */
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  const p = u.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, { "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "GET,POST,OPTIONS" });
    res.end(); return;
  }

  if (p === "/api/ping") return json(res, 200, { ok: true, rooms: rooms.size });

  /* --- long-poll: trả ngay nếu có gì mới, không thì treo tối đa 25s --- */
  if (p === "/api/room") {
    const code = (u.searchParams.get("room") || "").toUpperCase().slice(0, 6);
    if (!code) return json(res, 400, { error: "thiếu mã phòng" });
    const since = Number(u.searchParams.get("since"));
    const r = getRoom(code, true);
    if (!Number.isFinite(since) || r.rev > since) return json(res, 200, pub(r));
    const w = { res, timer: null };
    w.timer = setTimeout(() => {
      r.waiters = r.waiters.filter(x => x !== w);
      try { json(res, 200, { rev: r.rev, idle: true }); } catch (_) {}
    }, POLL_MS);
    r.waiters.push(w);
    req.on("close", () => {
      clearTimeout(w.timer);
      r.waiters = r.waiters.filter(x => x !== w);
    });
    return;
  }

  if (req.method !== "POST") return serveStatic(req, res, p);

  readBody(req, body => {
    if (!body) return json(res, 400, { error: "body không hợp lệ" });
    const code = String(body.room || "").toUpperCase().slice(0, 6);
    const cid = String(body.cid || "").slice(0, 64);
    if (!code || !cid) return json(res, 400, { error: "thiếu room hoặc cid" });
    const r = getRoom(code, true);

    /* --- vào ghế --- */
    if (p === "/api/join") {
      if (r.phase !== "lobby") return json(res, 409, { error: "ván đang chạy" });
      const name = String(body.name || "").trim().slice(0, 14) || "Người chơi";
      let color = Number(body.color), shape = Number(body.shape);
      if (!(color >= 0 && color < 8)) color = 0;
      if (!(shape >= 0 && shape < 8)) shape = 0;
      const mine = r.seats.findIndex(s => s.cid === cid);
      // màu / kiểu người khác đã lấy thì đổi sang cái còn trống
      const used = (k, v) => r.seats.some((s, i) => i !== mine && s[k] === v);
      while (used("color", color) && color < 8) color++;
      while (used("shape", shape) && shape < 8) shape++;
      if (color > 7 || shape > 7) return json(res, 409, { error: "hết màu hoặc kiểu trống" });
      if (mine >= 0) r.seats[mine] = { cid, name, color, shape };
      else {
        if (r.seats.length >= 8) return json(res, 409, { error: "phòng đã đủ 8 người" });
        r.seats.push({ cid, name, color, shape });
      }
      bump(code);
      return json(res, 200, { ok: true, seat: r.seats.findIndex(s => s.cid === cid) });
    }

    /* --- rời ghế --- */
    if (p === "/api/leave") {
      if (r.phase !== "lobby") return json(res, 409, { error: "ván đang chạy" });
      r.seats = r.seats.filter(s => s.cid !== cid);
      bump(code);
      return json(res, 200, { ok: true });
    }

    /* --- chủ phòng bắt đầu ván --- */
    if (p === "/api/start") {
      if (!isHost(r, cid)) return json(res, 403, { error: "chỉ chủ phòng bắt đầu được" });
      if (r.seats.length < 2) return json(res, 409, { error: "cần ít nhất 2 người" });
      if (!body.snap) return json(res, 400, { error: "thiếu bàn cờ ban đầu" });
      r.phase = "playing"; r.snap = body.snap; r.seq = 1;
      bump(code);
      return json(res, 200, { ok: true });
    }

    /* --- đẩy trạng thái sau một lượt --- */
    if (p === "/api/state") {
      if (!mayPush(r, cid)) return json(res, 403, { error: "chưa đến lượt bạn" });
      if (!body.snap) return json(res, 400, { error: "thiếu bàn cờ" });
      r.snap = body.snap; r.seq = (r.seq || 0) + 1;
      bump(code);
      return json(res, 200, { ok: true, seq: r.seq });
    }

    /* --- về sảnh để chơi ván mới --- */
    if (p === "/api/lobby") {
      if (!isHost(r, cid)) return json(res, 403, { error: "chỉ chủ phòng mở ván mới được" });
      r.phase = "lobby"; r.snap = null; r.seq = 0;
      bump(code);
      return json(res, 200, { ok: true });
    }

    return json(res, 404, { error: "không có route này" });
  });
});

/* dọn phòng cũ để không rò bộ nhớ */
setInterval(() => {
  for (const [code, r] of rooms)
    if (!r.waiters.length && now() - r.at > ROOM_TTL) rooms.delete(code);
}, 1000 * 60 * 10);

server.listen(PORT, () => {
  console.log("Cờ Tỷ Phú — server chạy ở cổng " + PORT);
  console.log("Mở http://localhost:" + PORT + " để chơi.");
});
module.exports = { server, rooms };
