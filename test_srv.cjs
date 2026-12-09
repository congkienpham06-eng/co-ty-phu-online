/* Test server thật: chạy nó lên, cho nhiều client long-poll song song.
   Nguồn duy nhất là server trong CNTT/Code — không bản sao nào khác. */
const http = require("http");
process.env.PORT = "38217";
const SRV = "./server.js";
const { server, rooms } = require(SRV);

const BASE = "http://127.0.0.1:38217";
const post = (route, body) => new Promise(res => {
  const data = JSON.stringify(body);
  const r = http.request(BASE + "/api/" + route,
    { method: "POST", headers: { "content-type": "application/json",
      "content-length": Buffer.byteLength(data) } },
    rp => { let b = ""; rp.on("data", c => b += c);
            rp.on("end", () => { try { res({ status: rp.statusCode, body: JSON.parse(b || "{}") }); }
                                 catch (_) { res({ status: rp.statusCode, body: {} }); } }); });
  r.on("error", e => res({ status: 0, body: { error: e.message } }));
  r.end(data);
});
const get = p => new Promise(res => {
  http.get(BASE + p, rp => { let b = ""; rp.on("data", c => b += c);
    rp.on("end", () => res({ status: rp.statusCode, body: b })); })
    .on("error", e => res({ status: 0, body: e.message }));
});

/** client long-poll: vòng lặp xin trạng thái, gom các bản nhận được */
function listen(room) {
  const c = { frames: [], last: null, alive: true, rev: -1 };
  (async function loop() {
    while (c.alive) {
      await new Promise(res => {
        const r = c.cur = http.get(BASE + "/api/room?room=" + room + "&since=" + c.rev, rp => {
          let b = "";
          rp.on("data", ch => b += ch);
          rp.on("end", () => {
            try {
              const d = JSON.parse(b || "{}");
              if (typeof d.rev === "number") c.rev = d.rev;
              if (!d.idle) { c.frames.push(d); c.last = d; }
            } catch (_) {}
            res();
          });
        });
        r.on("error", () => setTimeout(res, 100));
      });
    }
  })();
  // huy that su request dang treo, khong thi server van giu trong hang cho
  c.req = { destroy() { c.alive = false; try { c.cur && c.cur.destroy(); } catch (_) {} } };
  return c;
}
const tick = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const T = async (n, fn) => { try { await fn(); console.log("  OK   " + n); pass++; }
  catch (e) { console.log("  FAIL " + n + " -> " + e.message); fail++; } };

const fakeSnap = (cur, auc) => ({ cur, round: 1,
  players: [{ id: 0, name: "A" }, { id: 1, name: "B" }],
  props: [], log: [], phase: "roll", auc: auc || null });

(async () => {
  await tick(120);

  await T("server trả lời /api/ping", async () => {
    const r = await get("/api/ping");
    if (r.status !== 200) throw new Error("status " + r.status);
    if (!JSON.parse(r.body).ok) throw new Error("ping không ok");
  });

  await T("phục vụ được index.html", async () => {
    const r = await get("/");
    if (r.status !== 200) throw new Error("status " + r.status);
    if (!/Tỷ Phú/.test(r.body)) throw new Error("không phải trang game");
    if (r.body.length < 50000) throw new Error("file quá nhỏ: " + r.body.length);
  });

  await T("chặn đi ngược ra ngoài public (../)", async () => {
    const r = await get("/..%2F..%2Fserver.js");
    if (r.status === 200 && /createServer/.test(r.body))
      throw new Error("ĐỌC ĐƯỢC server.js — lỗ bảo mật");
  });

  const A = listen("TEST"), B = listen("TEST");
  await T("hai client nhận được trạng thái phòng ngay khi nối", async () => {
    await tick(150);
    if (!A.last || !B.last) throw new Error("chưa nhận gì");
    if (A.last.phase !== "lobby") throw new Error("phase=" + A.last.phase);
  });

  await T("A và B vào ghế, cả hai đều thấy", async () => {
    await post("join", { room: "TEST", cid: "A", name: "Kiên", color: 0, shape: 0 });
    await post("join", { room: "TEST", cid: "B", name: "Minh", color: 1, shape: 1 });
    await tick(120);
    if (A.last.seats.length !== 2) throw new Error("A thấy " + A.last.seats.length + " ghế");
    if (B.last.seats[1].name !== "Minh") throw new Error("tên lệch");
  });

  await T("trùng màu thì server tự đổi sang màu trống", async () => {
    await post("join", { room: "TEST", cid: "C", name: "Lan", color: 0, shape: 0 });
    await tick(100);
    const cols = A.last.seats.map(s => s.color);
    if (new Set(cols).size !== cols.length) throw new Error("vẫn trùng màu: " + cols);
    await post("leave", { room: "TEST", cid: "C" });
    await tick(80);
  });

  await T("không phải chủ phòng thì không bắt đầu được", async () => {
    const r = await post("start", { room: "TEST", cid: "B", snap: fakeSnap(0) });
    if (r.status !== 403) throw new Error("status " + r.status + " (phải 403)");
  });

  await T("chủ phòng bắt đầu, mọi người vào ván", async () => {
    const r = await post("start", { room: "TEST", cid: "A", snap: fakeSnap(0) });
    if (r.status !== 200) throw new Error(r.body.error);
    await tick(120);
    if (B.last.phase !== "playing") throw new Error("B chưa vào ván");
    if (!B.last.snap) throw new Error("B không có bàn cờ");
  });

  await T("chưa đến lượt thì server CHẶN đẩy trạng thái", async () => {
    const r = await post("state", { room: "TEST", cid: "B", snap: fakeSnap(1) });
    if (r.status !== 403) throw new Error("status " + r.status + " — server không chặn!");
  });

  await T("đến lượt thì đẩy được, người kia nhận ngay", async () => {
    const before = B.last.seq;
    const r = await post("state", { room: "TEST", cid: "A", snap: fakeSnap(1) });
    if (r.status !== 200) throw new Error(r.body.error);
    await tick(120);
    if (B.last.seq <= before) throw new Error("seq không tăng");
    if (B.last.snap.cur !== 1) throw new Error("B thấy cur=" + B.last.snap.cur);
  });

  await T("giờ tới lượt B: B đẩy được, A bị chặn", async () => {
    const bad = await post("state", { room: "TEST", cid: "A", snap: fakeSnap(0) });
    if (bad.status !== 403) throw new Error("A hết lượt mà vẫn đẩy được");
    const ok = await post("state", { room: "TEST", cid: "B", snap: fakeSnap(0) });
    if (ok.status !== 200) throw new Error("B đến lượt mà bị chặn: " + ok.body.error);
  });

  /* Đang có phiên đấu giá: người tới lượt RA GIÁ cũng phải đẩy được, không thì
     người chơi ở máy khác chỉ ngồi xem bot tranh nhau. Người ngoài cuộc vẫn bị
     chặn như thường. */
  await T("đang đấu giá: người tới lượt ra giá đẩy được, dù chưa tới lượt đi", async () => {
    // lượt đi của B (cur=1), nhưng tới lượt A ra giá
    const dauGia = { i: 6, san: 55, best: 0, ai: null, turn: 0, bo: [], chu: 1, tu: false };
    const r = await post("state", { room: "TEST", cid: "A", snap: fakeSnap(1, dauGia) });
    if (r.status !== 200) throw new Error("A tới lượt ra giá mà bị chặn: " + r.body.error);
  });

  await T("đang đấu giá: người ngoài cuộc vẫn bị chặn", async () => {
    // mayPush xét theo state ĐANG LƯU trên server, không phải gói đang gửi.
    // Dựng state mà A nắm CẢ HAI vai (tới lượt đi và tới lượt ra giá), lúc đó
    // B không còn cửa nào để được đẩy.
    const dauGia = { i: 6, san: 55, best: 0, ai: null, turn: 0, bo: [], chu: 1, tu: false };
    const a = await post("state", { room: "TEST", cid: "A", snap: fakeSnap(0, dauGia) });
    if (a.status !== 200) throw new Error("A không dựng được state: " + a.body.error);
    const r = await post("state", { room: "TEST", cid: "B", snap: fakeSnap(0, dauGia) });
    if (r.status !== 403) throw new Error("status " + r.status + " — server không chặn!");
  });

  await T("vào ghế khi ván đang chạy thì bị từ chối", async () => {
    const r = await post("join", { room: "TEST", cid: "D", name: "Hùng", color: 3, shape: 3 });
    if (r.status !== 409) throw new Error("status " + r.status);
  });

  await T("hai phòng khác mã thì không thấy nhau", async () => {
    const X = listen("ZZZZ");
    await tick(150);
    if (!X.last) throw new Error("phòng mới không trả trạng thái");
    if (X.last.phase !== "lobby") throw new Error("phòng mới đã playing?");
    if ((X.last.seats || []).length !== 0) throw new Error("phòng mới có sẵn ghế");
    X.req.destroy();
  });

  await T("chủ phòng mở ván mới, mọi người về sảnh", async () => {
    const r = await post("lobby", { room: "TEST", cid: "A" });
    if (r.status !== 200) throw new Error(r.body.error);
    await tick(120);
    if (B.last.phase !== "lobby") throw new Error("B chưa về sảnh");
    if (B.last.snap) throw new Error("bàn cờ chưa xoá");
  });

  await T("gói quá lớn bị chặn", async () => {
    const huge = { room: "TEST", cid: "A", snap: { x: "y".repeat(500 * 1024) } };
    const r = await post("state", huge);
    if (r.status === 200) throw new Error("server nhận gói 500 KB");
  });

  A.req.destroy(); B.req.destroy();
  await tick(80);
  await T("client ngắt kết nối thì server dọn khỏi hàng chờ", async () => {
    await tick(600);
    const r = rooms.get("TEST");
    if (r && r.waiters.length !== 0) throw new Error(r.waiters.length + " client còn sót");
  });

  console.log("\n" + pass + " pass, " + fail + " fail");
  server.close();
  process.exit(fail ? 1 : 0);
})();
