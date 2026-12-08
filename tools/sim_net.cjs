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
      ? { width: 300, height: 150, getContext: () => fakeCtx() } : mk("tmp")),
    getElementById: id => (els[id] = els[id] || mk(id)),
    addEventListener(){}, querySelectorAll: () => [], activeElement: null,
    fonts: { ready: { then(){} } },
  };
  const win = { innerWidth: 1400, innerHeight: 900, devicePixelRatio: 1,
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
  takeTurn, nextTurn, renderBar,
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
    const ad = A.env.els.btnRoll.disabled, bd = B.env.els.btnRoll.disabled;
    if (ad) throw new Error("A đến lượt mà bị chặn");
    if (!bd) throw new Error("B không đến lượt mà vẫn bấm được");
    if (!/Lượt của/.test(B.hint)) throw new Error("B không thấy nhắc chờ: " + B.hint);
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
    if (!A.env.els.btnRoll.disabled) throw new Error("A hết lượt mà vẫn bấm được");
    if (B.env.els.btnRoll.disabled) throw new Error("B đến lượt mà bị chặn");
  });

  await T("người vào sau khi ván đã chạy thì chỉ được xem", async () => {
    const E2 = makeClient(store, "uid-E", "Thảo");
    await E2.NET.init(); E2.setMode("online"); await tick(60);
    if (!E2.amSpectator()) throw new Error("đáng ra phải là người xem");
    E2.renderBar();
    if (!E2.env.els.btnRoll.disabled) throw new Error("người xem vẫn bấm được");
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

  await T("về sảnh: mọi người thoát ván", async () => {
    await A.NET.push({ phase: "lobby", seats: [], seq: 0, at: Date.now() });
    await tick(60);
    if (B.roomDoc.phase !== "lobby") throw new Error("B chưa về sảnh");
    if (B.amSpectator()) throw new Error("B vẫn bị coi là người xem");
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
