/* Test nhiều người: db giả theo hợp đồng API, nạp trang HAI LẦN thành
   hai client riêng (DOM riêng, state riêng) dùng chung một kho dữ liệu. */
const fs = require("fs");
const THREE = require("./three.min.js");
const html = fs.readFileSync("../src/ty-phu-don-bay.html", "utf8");

/* ---------------- kho dữ liệu dùng chung ---------------- */
function makeStore() {
  return { docs: new Map(), leases: new Map(), subsDoc: new Map(), subsCol: new Map() };
}
function makeDb(store, who) {
  const now = () => Date.now();
  const meta = { fromCache: false, hasPendingWrites: false };
  const snapOf = path => {
    const body = store.docs.get(path);
    return { id: path.split("/").pop(), exists: body !== undefined,
             data: () => (body === undefined ? undefined : body), metadata: meta };
  };
  const fireDoc = path => {
    for (const fn of (store.subsDoc.get(path) || [])) fn(snapOf(path));
    const col = path.split("/").slice(0, -1).join("/");
    for (const fn of (store.subsCol.get(col) || [])) {
      const docs = [...store.docs.keys()]
        .filter(k => k.startsWith(col + "/") && k.split("/").length === col.split("/").length + 1)
        .map(snapOf);
      fn({ docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: meta });
    }
  };
  const doc = path => ({
    id: path.split("/").pop(), path,
    async get() { return snapOf(path); },
    async set(data) { store.docs.set(path, JSON.parse(JSON.stringify(data))); fireDoc(path); },
    async update(data) {
      if (!store.docs.has(path)) { const e = new Error("invalid_argument"); e.code = "invalid_argument"; throw e; }
      store.docs.set(path, { ...store.docs.get(path), ...data }); fireDoc(path);
    },
    async delete() { store.docs.delete(path); fireDoc(path); },
    async acquire({ holder, ttlMs }) {
      const L = store.leases.get(path);
      if (L && L.expires > now() && L.holder !== holder) return { acquired: false, expiresAt: new Date(L.expires).toISOString() };
      const exp = now() + (ttlMs || 30000);
      store.leases.set(path, { holder, expires: exp });
      return { acquired: true, holder, version: 1, expiresAt: new Date(exp).toISOString() };
    },
    onSnapshot(next) {
      if (!store.subsDoc.has(path)) store.subsDoc.set(path, []);
      store.subsDoc.get(path).push(next);
      setTimeout(() => next(snapOf(path)), 0);
      return () => {};
    },
    collection: sub => collection(path + "/" + sub),
  });
  const collection = path => ({
    doc: id => doc(path + "/" + id),
    onSnapshot(next) {
      if (!store.subsCol.has(path)) store.subsCol.set(path, []);
      store.subsCol.get(path).push(next);
      setTimeout(() => {
        const docs = [...store.docs.keys()]
          .filter(k => k.startsWith(path + "/") && k.split("/").length === path.split("/").length + 1)
          .map(snapOf);
        next({ docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: meta });
      }, 0);
      return () => {};
    },
    limit() { return this; },
    async get() { return { docs: [], size: 0, empty: true, docChanges: () => [], metadata: meta }; },
  });
  return { doc, collection, __who: who };
}

/* ---------------- DOM giả cho mỗi client ---------------- */
const rootBlock = html.slice(html.indexOf(":root{"), html.indexOf("}", html.indexOf(":root{")));
const TOK = {};
for (const m of rootBlock.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) TOK[m[1]] = m[2].trim();

function fakeCtx() {
  const c = { fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, font: "", globalAlpha: 1,
    textAlign: "left", textBaseline: "alphabetic",
    scale(){}, translate(){}, rotate(){}, save(){}, restore(){}, fillRect(){}, strokeRect(){},
    clearRect(){}, beginPath(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, closePath(){},
    arc(){}, fill(){}, stroke(){}, fillText(){},
    measureText: t => ({ width: String(t).length * 19 }),
    getImageData() { const h = String(c.fillStyle).replace("#", "");
      const p = i => parseInt(h.slice(i, i + 2), 16) || 0;
      return { data: [p(0), p(2), p(4), 255] }; } };
  return c;
}
/* esc() thoát HTML bằng cách set textContent rồi đọc innerHTML của một
   <span>. Phần tử giả trả innerHTML rỗng nên MỌI tên người chơi đi qua esc()
   thành chuỗi trắng — lỗi của harness, không phải của code. */
const spanEl = () => ({ _t: "",
  set textContent(v){ this._t = String(v == null ? "" : v); },
  get textContent(){ return this._t; },
  get innerHTML(){ return this._t.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;"); },
  set innerHTML(v){ this._t = String(v); },
});
function makeEnv(uid, name) {
  const els = {};
  const mk = id => {
    const e = { id, hidden: false, textContent: "", value: "", className: "", disabled: false,
      title: "", childElementCount: 0, clientWidth: 1200, clientHeight: 900,
      offsetWidth: 380, offsetHeight: 520, _html: "",
      style: { setProperty(){}, removeProperty(){} }, dataset: {},
      classList: { add(){}, remove(){}, toggle(){} },
      appendChild(){}, insertAdjacentHTML(){}, focus(){}, addEventListener(){},
      removeEventListener(){}, setPointerCapture(){}, releasePointerCapture(){},
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 380, height: 520 }),
      closest: () => null,
      get innerHTML(){ return this._html; },
      set innerHTML(v){ this._html = String(v); },
      querySelector: () => mk(id + "-q"),
      querySelectorAll(sel) {
        // tra ve the gia cho moi data-attr tim thay trong innerHTML
        const m = String(sel).match(/\[data-([a-z]+)\]/);
        if (!m) return [];
        const re = new RegExp('data-' + m[1] + '="(\\d+)"', "g");
        return [...this._html.matchAll(re)].map(x => ({ dataset: { [m[1]]: x[1] }, onclick: null }));
      } };
    return e;
  };
  const doc = {
    documentElement: {},
    createElement: t => (t === "canvas"
      ? { width: 300, height: 150, getContext: () => fakeCtx() }
      : t === "span" ? spanEl() : mk("tmp")),
    getElementById: id => (els[id] = els[id] || mk(id)),
    addEventListener(){}, removeEventListener(){},
  // Trình duyệt thật luôn có document.querySelector. WIN_DEF đo mép hai thanh
    // ngang qua đây để cửa sổ nổi không đè lên chúng — trả về thẻ có
    // getBoundingClientRect dùng được chứ đừng trả proxy, kẻo ra NaN.
      querySelector: sel => {
      const bar = (top, bottom) => ({ getBoundingClientRect: () => ({
        left: 0, right: 1400, top, bottom, width: 1400, height: bottom - top }) });
      if (sel === ".tape") return bar(48, 96);
      if (sel === ".actionbar") return bar(820, 880);
      return null;
    },
    querySelectorAll: () => [], activeElement: null,
    fonts: { ready: { then(){} } },
  };
  const win = { innerWidth: 1400, innerHeight: 900, devicePixelRatio: 1,
    // harness này tự gọi takeTurn()/nextTurn() — xem kickBotMoMan()
    tuLaiLuot: true,
    addEventListener(){}, removeEventListener(){} };
  return { doc, win, els, uid, name };
}

/* ---------------- nạp trang thành một client ---------------- */
let js = html.slice(html.indexOf("<script>", html.indexOf("three.min.js")) + 8,
                    html.lastIndexOf("</script>"));
js = js.replace(/^"use strict";/, "");
const EXPORTS = `
module.exports={
  NET, get MODE(){return MODE}, setMode,
  get S(){return S}, newGame, renderAll,
  joinSeat, leaveSeat, startMatch, backToLobby,
  get seatList(){return seatList}, get roomDoc(){return roomDoc},
  get myId(){return myId}, trimState, amSpectator, pushState,
  get lobbyHtml(){return document.getElementById("lobby").innerHTML},
  setPick:(c,h,n)=>{pick={color:c,shape:h,name:n}},
  takeTurn, nextTurn, renderBar, B3, newMatch, amHost,
  auction, aucSan, aucHan, get auc(){return S.auc}, BOARD,
  get turnDriver(){return turnDriver}, set turnDriver(v){turnDriver=v},
  get appliedSeq(){return appliedSeq}, pushState,
  get hint(){return document.getElementById("hint").innerHTML},
};`;
function makeClient(store, uid, name) {
  const env = makeEnv(uid, name);
  const RealCam = THREE.PerspectiveCamera;
  const T = Object.create(THREE);
  T.WebGLRenderer = class { constructor(){ this.shadowMap = {}; this.domElement = env.doc.getElementById("c3d"); }
    setPixelRatio(){} setSize(){} render(){} };
  env.win.claude = { use: async n => (n === "db" ? makeDb(store, uid)
    : n === "user" ? { id: async () => uid, me: async () => ({ name }),
                       isOwner: async () => false, canEdit: async () => true,
                       can: async () => true }
    : null) };
  const mod = { exports: {} };
  new Function("module", "document", "window", "matchMedia", "ResizeObserver",
    "MutationObserver", "requestAnimationFrame", "performance", "devicePixelRatio",
    "getComputedStyle", "THREE", "self", js + EXPORTS)(
    mod, env.doc, env.win, () => ({ matches: false, addEventListener(){} }),
    class { observe(){} }, class { observe(){} }, () => 0, { now: () => Date.now() },
    1, () => ({ getPropertyValue: n => TOK[n] || "#808080" }), T, env.win);
  return Object.assign(mod.exports, { env });
}

/* ================= KIỂM TRA ================= */
const tick = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const T = async (name, fn) => {
  try { await fn(); console.log("  OK   " + name); pass++; }
  catch (e) { console.log("  FAIL " + name + " -> " + e.message); fail++; }
};

setTimeout(() => { console.log("  !! TEST TREO - co phep kiem cho click ma khong ai click"); process.exit(1); }, 20000);
(async () => {
  const store = makeStore();
  const A = makeClient(store, "uid-A", "Kiên");
  const B = makeClient(store, "uid-B", "Minh");

  await T("hai client nạp được, mặc định chơi với bot", () => {
    if (A.MODE !== "local" || B.MODE !== "local") throw new Error("mode sai");
    if (A.S.players.length !== 3) throw new Error("local phải có 3 người (1 + 2 bot)");
  });

  await T("NET.init() kết nối được db giả", async () => {
    const ra = await A.NET.init(), rb = await B.NET.init();
    if (ra !== "ok" || rb !== "ok") throw new Error("init: " + ra + "/" + rb);
    if (!A.NET.ready) throw new Error("NET.ready false");
  });

  await T("vào chế độ online thì hiện sảnh chờ", async () => {
    A.setMode("online"); B.setMode("online");
    await tick(30);
    if (!/Sảnh chờ/.test(A.lobbyHtml)) throw new Error("không thấy sảnh");
  });

  await T("A giành ghế 0, B giành ghế 1", async () => {
    A.setPick(0, 0, "Kiên"); await A.joinSeat(); await tick(30);
    B.setPick(1, 1, "Minh"); await B.joinSeat(); await tick(30);
    const sa = A.seatList.filter(Boolean), sb = B.seatList.filter(Boolean);
    if (sa.length !== 2) throw new Error("A thấy " + sa.length + " ghế");
    if (sb.length !== 2) throw new Error("B thấy " + sb.length + " ghế");
    if (sa[0].uid !== "uid-A" || sa[1].uid !== "uid-B") throw new Error("thứ tự ghế sai");
  });

  await T("hai người cùng giành một ghế: chỉ một thắng (acquire)", async () => {
    const C = makeClient(store, "uid-C", "Lan");
    const D = makeClient(store, "uid-D", "Hùng");
    await C.NET.init(); await D.NET.init();
    const r = await Promise.all([
      C.NET.claimSeat(5, { name: "Lan", color: 5, shape: 5 }),
      D.NET.claimSeat(5, { name: "Hùng", color: 6, shape: 6 }),
    ]);
    const won = r.filter(Boolean).length;
    if (won !== 1) throw new Error(won + " người cùng thắng một ghế");
    const body = store.docs.get("seats/5");
    if (!body || !body.uid) throw new Error("ghế không có chủ");
    // dọn QUA API, không xoá thẳng Map — xoá thẳng thì subscriber không hay biết
    await C.NET.releaseSeat(5); await D.NET.releaseSeat(5);
    store.leases.delete("seats/5");
    await tick(30);
    if (A.seatList.filter(Boolean).length !== 2) throw new Error("dọn ghế không sạch");
  });

  await T("A bấm Bắt đầu: B nhận được bàn cờ", async () => {
    await A.startMatch(); await tick(60);
    if (!B.roomDoc || B.roomDoc.phase !== "playing") throw new Error("B chưa vào ván");
    if (B.S.players.length !== 2) throw new Error("B thấy " + B.S.players.length + " người");
    if (B.S.players[1].name !== "Minh") throw new Error("tên lệch: " + B.S.players[1].name);
  });

  await T("mỗi bên biết mình là ai (myId)", () => {
    if (A.myId !== 0) throw new Error("A.myId=" + A.myId);
    if (B.myId !== 1) throw new Error("B.myId=" + B.myId);
  });

  await T("chỉ người đến lượt bấm được, người kia bị chặn", () => {
    A.renderBar(); B.renderBar();
    // Thứ tự lượt bốc NGẪU NHIÊN lúc bắt đầu ván, nên đừng giả định A đi
    // trước chỉ vì A vào phòng trước. Hỏi state xem ai đang tới lượt.
    const [co, khong] = A.S.cur === A.myId ? [A, B] : [B, A];
    // Không còn nút "Tung xúc xắc": xúc xắc trên bàn là nút, renderBar() bật
    // tắt nó qua B3.armDice(). Kiểm đúng đường dây đó.
    if (!co.B3.diceReady) throw new Error("người đến lượt mà xúc xắc không bấm được");
    if (khong.B3.diceReady) throw new Error("người chưa tới lượt mà xúc xắc vẫn bấm được");
    if (!/Lượt của/.test(khong.hint)) throw new Error("không thấy nhắc chờ: " + khong.hint);
  });

  await T("A đổi bàn cờ rồi đẩy lên, B nhận được", async () => {
    // Không gọi takeTurn() ở đây: lượt của người thật sẽ mở bảng mua đất rồi
    // CHỜ CLICK, DOM giả không ai click nên sẽ treo. Logic lượt đã có bộ 240
    // ván phủ; ở đây chỉ kiểm đường đồng bộ.
    A.S.players[0].pos = 17;
    A.S.players[0].cash = 1234;
    A.S.cur = 1;
    A.pushState();
    await tick(250);
    if (B.S.players[0].pos !== 17) throw new Error("B thấy pos=" + B.S.players[0].pos);
    if (B.S.players[0].cash !== 1234) throw new Error("B thấy cash=" + B.S.players[0].cash);
    if (B.S.cur !== 1) throw new Error("B thấy lượt của " + B.S.cur);
  });

  await T("tới lượt B thì B bấm được, A bị chặn", () => {
    A.renderBar(); B.renderBar();
    if (A.B3.diceReady) throw new Error("A hết lượt mà vẫn bấm được");
    if (!B.B3.diceReady) throw new Error("B đến lượt mà bị chặn");
  });

  await T("người vào sau khi ván đã chạy thì chỉ được xem", async () => {
    const E2 = makeClient(store, "uid-E", "Thảo");
    await E2.NET.init(); E2.setMode("online"); await tick(60);
    if (!E2.amSpectator()) throw new Error("đáng ra phải là người xem");
    E2.renderBar();
    if (E2.B3.diceReady) throw new Error("người xem vẫn bấm được");
    if (!/xem/.test(E2.hint)) throw new Error("không báo đang xem: " + E2.hint);
  });

  await T("trạng thái gửi đi đã cắt nhật ký, dưới 10 KB", () => {
    const raw = JSON.stringify(A.S).length;
    const sent = JSON.stringify(A.trimState(A.S)).length;
    if (sent > 10240) throw new Error("gửi " + (sent / 1024).toFixed(1) + " KB");
    if (A.trimState(A.S).log.length > 30) throw new Error("nhật ký chưa cắt");
    console.log("       (thô " + (raw / 1024).toFixed(1) + " KB -> gửi "
      + (sent / 1024).toFixed(1) + " KB)");
  });

  /* Lỗi đã gặp khi chơi thật: bấm "Game mới" giữa ván online thì chủ phòng tự
     biến thành "Bạn + 2 bot", những người khác mất hẳn khỏi bàn (máy họ vẫn giữ
     ván cũ nên trông vẫn bình thường). Nguyên nhân: newGame() dựng ván
     chơi-với-bot ngay trên state đang dùng chung. */
  /* Thanh dưới bàn cờ phải cho MỌI MÁY biết ai bốc trúng thẻ gì. Trước đây
     nội dung thẻ chỉ hiện trên máy người bốc, máy khác chỉ thấy trong nhật ký. */
  await T("ai bốc thẻ gì thì máy khác cũng đọc được ở thanh dưới", async () => {
    // nội dung có <strong> như thẻ thật: thanh dưới phải hiện chữ đã lột,
    // không phải nguyên cái thẻ HTML
    A.S.notice = { d: "Khí Vận", who: "Kiên", m: "Trả mỗi người <strong>50$</strong>" };
    A.pushState();
    await tick(250);
    if (!B.S.notice) throw new Error("B không nhận được thông báo");
    // state mang chuỗi GỐC còn thẻ HTML; lột là việc của lúc vẽ, không phải
    // của state — nhật ký vẫn cần thẻ đó để in đậm
    if (!/Trả mỗi người/.test(B.S.notice.m))
      throw new Error("B nhận nội dung khác: " + B.S.notice.m);
    B.renderAll();
    const bar = B.env.els.cardbar, txt = B.env.els.cbText;
    if (bar.hidden !== false) throw new Error("thanh dưới vẫn ẩn ở máy B");
    if (!/Kiên/.test(txt.textContent) || !/50\$/.test(txt.textContent))
      throw new Error("thanh dưới ghi: " + txt.textContent);
    if (/[<>]/.test(txt.textContent))
      throw new Error("thẻ HTML lọt ra cho người chơi đọc: " + txt.textContent);
  });

  await T("bảng giữa báo đến lượt ai, cả ở máy người không đến lượt", () => {
    B.S.cur = 0;                       // B ngồi ghế 1 nên đây là lượt người khác
    B.renderAll();
    const bar = B.env.els.turnbar, txt = B.env.els.tbText;
    if (bar.hidden !== false) throw new Error("bảng đến lượt đang bị ẩn");
    if (!/Đến lượt/.test(txt.innerHTML))
      throw new Error("bảng không ghi 'Đến lượt': " + txt.innerHTML);
    if (!new RegExp(B.S.players[0].name).test(txt.innerHTML))
      throw new Error("không nêu tên người đến lượt: " + txt.innerHTML);
    // và không còn nhắc trùng ở góc phải bảng cân đối nữa
    if (/lượt bạn|chờ /.test(B.env.els.bsTurn.textContent || ""))
      throw new Error("góc phải vẫn nhắc lượt: " + B.env.els.bsTurn.textContent);
  });

  await T("người không phải chủ phòng bấm Game mới thì không phá được ván", async () => {
    if (A.amHost() !== true) throw new Error("A giữ ghế 0 nên phải là chủ phòng");
    if (B.amHost() !== false) throw new Error("B không được là chủ phòng");
    const nB = B.S.players.length;
    await B.newMatch();
    await tick(120);
    if (B.roomDoc.phase !== "playing")
      throw new Error("người thường huỷ được ván: pha " + B.roomDoc.phase);
    if (B.S.players.some(p => p.bot))
      throw new Error("state của B bị thay bằng ván có bot");
    if (B.S.players.length !== nB)
      throw new Error("số người đổi từ " + nB + " thành " + B.S.players.length);
  });

  await T("chủ phòng bấm Game mới: cả phòng về sảnh, không thành ván bot", async () => {
    const nA = A.S.players.length;
    await A.newMatch();
    await tick(250);
    if (A.roomDoc.phase !== "lobby") throw new Error("phòng vẫn ở pha " + A.roomDoc.phase);
    if (B.roomDoc.phase !== "lobby") throw new Error("B chưa về sảnh");
    if (A.S.players.some(p => p.bot)) throw new Error("state bị thay bằng ván có bot");
    if (A.S.players.length !== nA)
      throw new Error("số người đổi từ " + nA + " thành " + A.S.players.length);
  });

  await T("về sảnh: mọi người thoát ván", async () => {
    await A.NET.push({ phase: "lobby", seats: [], seq: 0, at: Date.now() });
    await tick(60);
    if (B.roomDoc.phase !== "lobby") throw new Error("B chưa về sảnh");
    if (B.amSpectator()) throw new Error("B vẫn bị coi là người xem");
  });

  await T("số xúc xắc chọn ở sảnh chờ, chỉ chủ phòng đổi được", async () => {
    // đang ở pha sảnh sau khi về lobby
    // Chỉ vào ghế khi CHƯA có ghế: joinSeat() lấy ghế trống đầu tiên mà không
    // hỏi mình đã ngồi chưa. Giao diện thật ẩn nút "Vào ghế" khi đã có ghế nên
    // không xảy ra, nhưng test gọi thẳng hàm thì ngồi hai lần.
    const daNgoi = (c, uid) => c.seatList.some(x => x && x.uid === uid);
    if(!daNgoi(A, "uid-A")){ A.setPick(0, 0, "Kiên"); await A.joinSeat(); await tick(60); }
    if(!daNgoi(B, "uid-B")){ B.setPick(1, 1, "Minh"); await B.joinSeat(); await tick(60); }
    if (!/Số xúc xắc/.test(A.lobbyHtml))
      throw new Error("sảnh của chủ phòng không có ô chọn số xúc xắc");
    if (!/data-dice="1"/.test(A.lobbyHtml))
      throw new Error("chủ phòng không có nút đổi số xúc xắc");
    if (!/lobRounds/.test(A.lobbyHtml))
      throw new Error("chủ phòng không có ô chọn số vòng");
    if (/lobRounds/.test(B.lobbyHtml))
      throw new Error("người thường cũng đổi được số vòng");
    if (/data-dice="1"/.test(B.lobbyHtml))
      throw new Error("người thường cũng đổi được số xúc xắc");
    if (!/Chủ phòng chọn/.test(B.lobbyHtml))
      throw new Error("người thường không được nói ai chọn: " + B.lobbyHtml.slice(0, 120));
    // chọn quân phải là bóng quân thật, không phải ký tự ▮▲●■ như trước
    const sv = (A.lobbyHtml.match(/class="pawn-ic"/g) || []).length;
    if (sv < 8) throw new Error("sảnh chờ chỉ có " + sv + " bóng quân, cần ít nhất 8");
    if (/[▮▲●■◆◇◎⬟]/.test(A.lobbyHtml))
      throw new Error("sảnh chờ còn ký tự cũ, không phải hình quân thật");
  });

  /* Bot trong ván online. Thứ tự "người thật trước, bot sau" là bắt buộc:
     `myId` lấy theo chỉ số ghế, và server chỉ nhận lệnh đẩy của người giữ ghế
     `snap.cur` — bot xếp sau nên chỉ số của nó vượt mảng ghế, `mayPush` gặp
     ghế không tồn tại thì cho qua, nhờ vậy máy đang chạy lượt bot đẩy được. */
  await T("chủ phòng thêm bot vào ván, người thật đứng trước bot", async () => {
    if (!/lobBots/.test(A.lobbyHtml)) throw new Error("chủ phòng không thấy ô thêm bot");
    if (/lobBots/.test(B.lobbyHtml)) throw new Error("người thường cũng đổi được số bot");

    A.env.els.lobBots.onchange({ target: { value: "2" } });
    await A.startMatch();
    await tick(250);

    const nguoi = A.seatList.filter(Boolean).length;
    const ps = A.S.players;
    if (ps.length !== nguoi + 2)
      throw new Error("ván có " + ps.length + " người, cần " + nguoi + " thật + 2 bot");
    if (ps.slice(0, nguoi).some(p => p.bot))
      throw new Error("người thật bị đánh dấu là bot");
    if (!ps.slice(nguoi).every(p => p.bot))
      throw new Error("bot xếp không đúng chỗ — phải nằm SAU hết người thật");

    const mau = new Set(ps.map(p => p.cv)), kieu = new Set(ps.map(p => p.shape));
    if (mau.size !== ps.length) throw new Error("bot trùng màu quân với người thật");
    if (kieu.size !== ps.length) throw new Error("bot trùng kiểu quân với người thật");

    // máy bên kia nhận được, và vẫn biết mình là ai chứ không trỏ nhầm vào bot
    if (B.S.players.length !== ps.length)
      throw new Error("B thấy " + B.S.players.length + " người, A thấy " + ps.length);
    const ghe = B.seatList.findIndex(x => x && x.uid === "uid-B");
    if (B.myId !== ghe) throw new Error("B.myId = " + B.myId + ", ghế thật là " + ghe);
    if (B.S.players[B.myId].bot) throw new Error("B bị trỏ vào một con bot");
    if (B.amSpectator()) throw new Error("B thành người xem dù đang giữ ghế");
  });

  /* Đấu giá với người chơi ở MÁY KHÁC. Đây là lý do phiên đấu giá phải là máy
     trạng thái nằm trong S chứ không phải một vòng lặp await trên một máy:
     phiên cần ý kiến cả bàn, mà mỗi người ngồi một máy.

     Luồng: A (chủ đất, trọng tài) mở phiên và ĐỨNG CHỜ -> B nhận state, thấy
     tới lượt mình, bảng ra giá bật lên -> B bấm, đẩy state -> A nhận được,
     chạy tiếp và chốt sổ. */
  await T("người chơi ở máy khác ra giá được, không chỉ ngồi xem", async () => {
    const i = 6;                               // Cao Bằng, 100$
    for (const C of [A, B]) {
      C.S.props[i].own = 0;                    // A giữ đất
      C.S.props[i].mortg = true;
      C.S.props[i].aucN = 99;                  // quá hạn
      C.S.props[i].aucTu = false;              // bị ép -> ngân hàng thu
      C.S.players[0].cash = 500;
      C.S.players[1].cash = 900;
      // ván này có 2 bot (từ phép kiểm trước). Cho bot trắng tay để phiên chỉ
      // còn B đấu — không thì bot nâng giá, B bị hỏi lần hai và test treo.
      C.S.players.slice(2).forEach(q => { q.cash = 0; });
    }
    const san = A.aucSan(i);
    const tienB = B.S.players[1].cash;

    // takeTurn() giữ tham chiếu tới object người chơi trong S.players. Nếu
    // state của B làm A thay cả S thì tham chiếu này thành đồ mồ côi: quân đi
    // rồi lại về chỗ cũ, vòng sau xuất phát từ chỗ cũ. Giữ lại để kiểm.
    const pRef = A.S.players[0];
    pRef.pos = 11;                             // A đang ở Thái Nguyên

    const xong = A.auction(i);                 // A mở phiên rồi chờ B
    await tick(300);

    if (!B.auc) throw new Error("B không nhận được phiên đấu giá");
    if (B.auc.turn !== B.myId)
      throw new Error("B không được mời ra giá (turn=" + B.auc.turn + ", myId=" + B.myId + ")");
    const o = B.env.els.aBidR;
    if (!o) throw new Error("máy B không mở bảng ra giá");

    o.value = String(san + 20);                // B ra giá trên sàn
    B.env.els.aBid.onclick();
    await tick(400);

    const ban = await xong;
    if (!ban) throw new Error("B đã ra giá mà phiên vẫn coi như không ai mua");
    if (A.S.props[i].own !== 1)
      throw new Error("đất không về tay B (chủ mới = " + A.S.props[i].own + ")");
    if (A.S.props[i].mortg) throw new Error("mua xong vẫn còn thế chấp");
    const traRa = tienB - A.S.players[1].cash;
    if (traRa !== san + 20) throw new Error("B trả " + traRa + "$, ra giá " + (san + 20) + "$");
    if (A.S.auc) throw new Error("phiên chưa được dọn khỏi state");

    // Tham chiếu cũ phải vẫn là object ĐANG nằm trong state
    if (A.S.players[0] !== pRef)
      throw new Error("state bị thay cả cụm — tham chiếu takeTurn() đang giữ thành đồ mồ côi");
    pRef.pos = 7;                              // như step() dời quân sau khi tung
    if (A.S.players[0].pos !== 7)
      throw new Error("dời quân qua tham chiếu cũ mà state vẫn ở ô " +
        A.S.players[0].pos + " — quân sẽ chạy rồi về chỗ cũ");
  });

  /* Máy đang tính lượt là chủ của S. Gói từ ngoài vào giữa lượt bao giờ
     cũng là ảnh CŨ hơn, thay cả S là nuốt mất những gì vừa làm trong lượt.
     Đã gặp thật khi chơi online: bốc thẻ "đi tới Thái Nguyên" mà quân đứng
     yên ở ô Cơ Hội, quyền xây không có, hết lượt vẫn ở đó, vòng sau tung
     xuất phát từ ô cũ.

     Phép kiểm bật cờ `turnDriver` thủ công chứ không gọi `takeTurn()`:
     harness này để `requestAnimationFrame` là hàm rỗng nên `roll3d()` treo mãi
     không bao giờ xong (cùng lý do `sim_dice.cjs` phải tách ra khỏi
     `sim3d.cjs`). Phần `takeTurn()` bật/tắt cờ là cái bọc try/finally ba dòng. */
  await T("máy đang tính lượt thì ảnh cũ không đè lên được", async () => {
    A.S.auc = null; A.S.busy = false; A.S.phase = "roll";
    A.S.cur = 0; A.S.oi = A.S.order.indexOf(0);
    A.S.players[0].pos = 5;
    A.pushState();
    await tick(250);
    if (B.S.players[0].pos !== 5)
      throw new Error("B chưa nhận ảnh đầu (B thấy ô " + B.S.players[0].pos + ")");

    // A đang tính lượt và đã đi tới ô 11 — chưa đẩy
    A.turnDriver = true;
    A.S.players[0].pos = 11;
    A.S.buildAt = 11;

    // B đẩy ẢNH CŨ lên (B vẫn tướng A ở ô 5)
    B.pushState();
    await tick(300);

    if (A.S.players[0].pos !== 11 || A.S.buildAt !== 11)
      throw new Error("ảnh cũ đè lên máy đang tính lượt: quân bật về ô " +
        A.S.players[0].pos + ", buildAt=" + A.S.buildAt);

    // nhưng cờ chỉ che ĐÚNG lúc đang tính lượt: hết lượt thì phải nhận lại
    A.turnDriver = false;
    B.S.players[1].cash = 1234;
    B.pushState();
    await tick(300);
    if (A.S.players[1].cash !== 1234)
      throw new Error("hết lượt rồi mà A vẫn không nhận state của ai — cờ chặn quá rộng");
  });

  /* Đẩy bị từ chối thì phải MỞ KHÓA để nhận lại state của server.
     `pushState()` đoán trước `appliedSeq = pushSeq` để khỏi áp lại gói của chính
     mình. Nhưng khi server từ chối (403 "chưa đến lượt bạn"), con số đoán đó
     thành cái khóa tự đóng: đúng gói mang số ấy của server bị bỏ qua, và hai
     máy lệch nhau vĩnh viễn. Gặp thật lúc chơi thử hai máy: một bên chạy tới
     vòng 4 trong khi bên kia đứng ở vòng 2, không bên nào báo lỗi gì.

     `true` (bản artifact ghi thẳng vào db, không trả seq) là THÀNH CÔNG —
     phải giữ nguyên số vừa đoán, đừng mở khóa nhầm. */
  await T("đẩy bị từ chối thì mở khóa để nhận lại state của server", async () => {
    const day = A.NET.push;
    try {
      A.NET.push = () => Promise.resolve(false);        // server từ chối
      A.pushState();
      await tick(120);
      if (A.appliedSeq !== -1)
        throw new Error("bị từ chối mà vẫn giữ appliedSeq=" + A.appliedSeq +
          " — gói đúng số đó của server sẽ bị bỏ qua");

      A.NET.push = () => Promise.resolve(true);          // bản artifact: thành công
      A.pushState();
      const doan = A.appliedSeq;
      await tick(120);
      if (A.appliedSeq !== doan)
        throw new Error("đẩy thành công (true) mà lại mở khóa: " + doan + " -> " + A.appliedSeq);

      A.NET.push = () => Promise.resolve({ ok: true, seq: 99 });   // bản server
      A.pushState();
      await tick(120);
      if (A.appliedSeq !== 99)
        throw new Error("không nhận seq thật từ server: " + A.appliedSeq);
    } finally { A.NET.push = day; }
  });

  await T("Bảng theo dõi là cửa sổ nổi, mở sẵn và bật tắt được", () => {
    const w = A.env.els.railwin;
    if (w.hidden !== false) throw new Error("Bảng theo dõi không mở sẵn lúc vào game");
    A.env.els.btnRail.onclick();
    if (w.hidden !== true) throw new Error("bấm Ẩn bảng mà cửa sổ không ẩn");
    A.env.els.btnRail.onclick();
    if (w.hidden !== false) throw new Error("bấm lần nữa mà không hiện lại");
    // ba bảng vẫn nằm trong đó và vẫn được vẽ
    A.renderAll();
    if (!A.env.els.bs.innerHTML) throw new Error("Bảng cân đối rỗng");
    if (!A.env.els.stand.innerHTML) throw new Error("Xếp hạng rỗng");
  });

  await T("không có window.claude thì online tắt, local vẫn chạy", async () => {
    const env = makeEnv("x", "x");
    const T2 = Object.create(THREE);
    T2.WebGLRenderer = class { constructor(){ this.shadowMap = {}; this.domElement = env.doc.getElementById("c"); }
      setPixelRatio(){} setSize(){} render(){} };
    const mod = { exports: {} };
    new Function("module", "document", "window", "matchMedia", "ResizeObserver",
      "MutationObserver", "requestAnimationFrame", "performance", "devicePixelRatio",
      "getComputedStyle", "THREE", "self", js + EXPORTS)(
      mod, env.doc, env.win, () => ({ matches: false, addEventListener(){} }),
      class { observe(){} }, class { observe(){} }, () => 0, { now: () => Date.now() },
      1, () => ({ getPropertyValue: n => TOK[n] || "#808080" }), T2, env.win);
    const r = await mod.exports.NET.init();
    if (r !== "noenv") throw new Error("init trả " + r);
    if (mod.exports.S.players.length !== 3) throw new Error("local hỏng");
  });

  console.log("\n" + pass + " pass, " + fail + " fail");
  process.exit(fail ? 1 : 0);
})();
