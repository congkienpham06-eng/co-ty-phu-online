/* Test tích hợp tầng 3D: three.js THẬT + DOM giả.
   Harness cũ không có THREE nên `ok` luôn false và toàn bộ nhánh 3D
   chưa từng chạy — đó là lý do lỗi "không hiện quân cờ" lọt qua. */
const fs = require("fs");
const THREE = require("./three.min.js");

const html = fs.readFileSync("../src/ty-phu-don-bay.html", "utf8");

// ---- token màu lấy thẳng từ :root của trang ----
const rootBlock = html.slice(html.indexOf(":root{"), html.indexOf("}", html.indexOf(":root{")));
const TOK = {};
for (const m of rootBlock.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) TOK[m[1]] = m[2].trim();

// ---- canvas 2D giả: đủ để code vẽ texture chạy không nổ ----
function fakeCtx(el) {
  const c = {
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, font: "", globalAlpha: 1,
    textAlign: "left", textBaseline: "alphabetic",
    scale() {}, translate() {}, rotate() {}, save() {}, restore() {},
    fillRect() {}, strokeRect() {}, clearRect() {},
    beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {},
    arc() {}, fill() {}, stroke() {},
    fillText(t) { if (el) el.texts.push(String(t)); },
    measureText(t) { return { width: String(t).length * 19 }; },
    getImageData() {
      const h = String(c.fillStyle).replace("#", "");
      const p = i => parseInt(h.slice(i, i + 2), 16) || 0;
      return { data: [p(0), p(2), p(4), 255] };
    },
  };
  return c;
}
const canvases = [];
function fakeCanvas() {
  const el = { width: 300, height: 150, texts: [] };
  el.getContext = () => el._c || (el._c = fakeCtx(el));
  canvases.push(el);
  return el;
}

// ---- element giả ----
const elements = {};
function fakeEl(id) {
  if (elements[id]) return elements[id];
  const e = {
    id, hidden: false, textContent: "", innerHTML: "", value: "", className: "",
    childElementCount: 0, clientWidth: 1200, clientHeight: 900,
    offsetWidth: 380, offsetHeight: 520,
    style: { setProperty() {}, removeProperty() {} }, dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    appendChild() {}, insertAdjacentHTML() {}, focus() {},
    _h: {},
    addEventListener(t, fn) { (this._h[t] = this._h[t] || []).push(fn); },
    removeEventListener() {},
    dispatch(t, ev) { for (const fn of (this._h[t] || [])) fn(ev); },
    setPointerCapture() {}, releasePointerCapture() {},
    querySelector: () => fakeEl(id + "-q"), querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 380, height: 520 }),
    closest: () => null,
  };
  elements[id] = e;
  return e;
}

// ---- global giả ----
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
global.document = {
  documentElement: {},
  createElement: t => (t === "canvas" ? fakeCanvas()
    : t === "span" ? spanEl() : fakeEl("tmp")),
  getElementById: fakeEl,
  addEventListener() {}, removeEventListener() {},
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
  fonts: { ready: { then() {} } },
};
global.getComputedStyle = () => ({ getPropertyValue: n => TOK[n] || "#808080" });
global.window = { innerWidth: 1400, innerHeight: 900, devicePixelRatio: 1,
  // harness này tự gọi takeTurn()/nextTurn(): tắt cú đá mở màn cho bot,
  // kẻo có một lượt lạc vào giữa hai phép kiểm. Xem kickBotMoMan().
  tuLaiLuot: true,
  addEventListener() {}, removeEventListener() {} };
global.devicePixelRatio = 1;
global.matchMedia = () => ({ matches: false, addEventListener() {} });
global.ResizeObserver = class { observe() {} };
global.MutationObserver = class { observe() {} };
global.requestAnimationFrame = () => 0;      // không chạy vòng lặp vẽ
global.performance = { now: () => 0 };
global.THREE = THREE;

// ---- renderer giả (không có WebGL trong node) ----
THREE.WebGLRenderer = class {
  constructor() {
    this.shadowMap = {};
    this.domElement = fakeEl("canvas3d");
  }
  setPixelRatio() {} setSize() {} render() {}
};

// ---- bắt instance camera để chiếu toạ độ màn hình ----
let camRef = null;
const RealCam = THREE.PerspectiveCamera;
THREE.PerspectiveCamera = function (...a) {
  const c = new RealCam(...a);
  camRef = c;
  return c;
};
THREE.PerspectiveCamera.prototype = RealCam.prototype;

// ---- ghi lại mọi vật được thêm vào scene ----
const added = [];
let sceneRef = null;
const realAdd = THREE.Object3D.prototype.add;
THREE.Object3D.prototype.add = function (...o) {
  if (this.type === "Scene") { sceneRef = this; added.push(...o); }
  return realAdd.apply(this, o);
};

// ---- nạp script của trang ----
let js = html.slice(html.indexOf("<script>", html.indexOf("three.min.js")) + 8,
                    html.lastIndexOf("</script>"));
js = js.replace(/^"use strict";/, "");
const mod = { exports: {} };
new Function("module", "exports", js + "\nmodule.exports={getS:()=>S,B3,newGame,renderAll,setNP:n=>{NPLAYERS=n},BOARD,tilePose};")
  (mod, mod.exports);
const API = mod.exports;

// ================= KIỂM TRA =================
let pass = 0, fail = 0;
function T(name, fn) {
  try { fn(); console.log("  OK   " + name); pass++; }
  catch (e) { console.log("  FAIL " + name + " -> " + e.message); fail++; }
}
/** quân cờ ĐANG ở trong scene (không tính những cái đã bị remove) */
const sprites = () => (sceneRef ? sceneRef.children : []).filter(
  o => o && o.type === "Group" && o.children.some(c => c.type === "Sprite"));

T("B3.init() chạy xong, ok = true", () => {
  if (!API.B3.ready) throw new Error("B3.ready vẫn false");
});
T("quân cờ được tạo lúc khởi tạo (lỗi vừa sửa)", () => {
  const n = sprites().length;
  if (n !== 3) throw new Error("có " + n + " quân, cần 3");
});
T("mỗi quân có nhãn tên", () => {
  for (const g of sprites())
    if (!g.children.some(c => c.type === "Sprite")) throw new Error("thiếu nhãn");
});
T("40 ô + đế + giữa bàn + 2 chồng thẻ đều vào scene", () => {
  const groups = added.filter(o => o && o.type === "Group").length;
  const meshes = added.filter(o => o && o.type === "Mesh").length;
  if (groups < 42) throw new Error("chỉ " + groups + " group (cần >=42: 40 ô + 2 chồng thẻ)");
  if (meshes < 2) throw new Error("thiếu đế bàn / mặt giữa");
});
T("renderAll() không nổ", () => { API.renderAll(); });
T("B3.sync() không nổ", () => { API.B3.sync(); });

for (const n of [2, 4, 6, 8]) {
  T("đổi sang " + n + " người: tạo đúng " + n + " quân, không nổ", () => {
    added.length = 0;
    API.setNP(n); API.newGame(); API.B3.rebuildPawns(); API.renderAll();
    if (API.getS().players.length !== n) throw new Error("state có " + API.getS().players.length + " người");
    const got = sprites().length;
    if (got !== n) throw new Error("dựng " + got + " quân");
  });
}
T("8 người: 8 kiểu dáng khác nhau", () => {
  added.length = 0;
  API.setNP(8); API.newGame(); API.B3.rebuildPawns();
  const kinds = new Set();
  for (const g of sprites())
    for (const c of g.children)
      if (c.type === "Mesh") kinds.add(c.geometry.type + ":" + JSON.stringify(c.geometry.parameters));
  // moi quan = de tru + 1 than; de giong nhau nen so kieu than = 8
  if (kinds.size < 9) throw new Error("chỉ " + kinds.size + " loại hình khối (cần 9 = 1 đế + 8 thân)");
});


/* Mũi tên ô Xuất Phát: chiều ĐÚNG được suy ra từ hình học thật, không từ
   suy luận trong đầu. Lấy chiều quân đi (ô 0 -> ô 1) rồi so với hướng thế giới
   của "sang phải trên ảnh" (u tăng trong thuộc tính uv của mặt ô). */
T("mũi tên ô Xuất Phát chỉ đúng chiều quân đi", () => {
  const p0 = API.tilePose(0), p1 = API.tilePose(1);
  const travel = new THREE.Vector3(p1.x - p0.x, 0, p1.z - p0.z).normalize();
  sceneRef.updateMatrixWorld(true);     // thiếu dòng này là toạ độ thế giới sai
  const grp = sceneRef.children.find(o => o && o.type === "Group" &&
    Math.abs(o.position.x - p0.x) < 1e-9 && Math.abs(o.position.z - p0.z) < 1e-9);
  if (!grp) throw new Error("không tìm được nhóm của ô 0");
  const face = grp.children.find(c => c.type === "Mesh" && c.geometry.type === "PlaneGeometry");
  if (!face) throw new Error("không tìm được mặt ô 0");
  const uv = face.geometry.attributes.uv, pos = face.geometry.attributes.position;
  let lo = null, hi = null;
  for (let k = 0; k < uv.count; k++) {
    if (uv.getY(k) < 0.5) continue;                 // lấy cùng một hàng v
    const w = new THREE.Vector3(pos.getX(k), pos.getY(k), pos.getZ(k))
      .applyMatrix4(face.matrixWorld);
    if (uv.getX(k) < 0.5) lo = w; else hi = w;
  }
  if (!lo || !hi) throw new Error("không đọc được uv của mặt ô");
  const right = hi.sub(lo).normalize();
  const want = travel.dot(right) > 0 ? "\u2192" : "\u2190";
  if (API.BOARD[0].ic !== want)
    throw new Error("ô vẽ '" + API.BOARD[0].ic + "' mà chiều đi cần '" + want + "'");
});

/* Tên chủ ô có thật sự được vẽ lên mặt ô hay không — đọc các chuỗi đã fillText
   lên canvas texture, chứ không tin "gọi hàm là xong". */
T("mua đất rồi thì tên chủ hiện trên ô, bán đi thì mất", () => {
  API.setNP(3); API.newGame(); API.B3.rebuildPawns(); API.B3.sync();
  const S = API.getS(), me = S.players[0], i = 1;
  canvases.length = 0;
  S.props[i].own = 0; API.B3.sync();
  const hit = canvases.filter(c => c.texts.some(t => t === me.name));
  if (!hit.length) throw new Error("không ô nào vẽ tên '" + me.name + "'");
  if (!hit[0].texts.some(t => t.indexOf("$") >= 0))
    throw new Error("ô có tên chủ nhưng mất giá tiền");
  canvases.length = 0;
  S.props[i].own = null; API.B3.sync();
  if (canvases.some(c => c.texts.some(t => t === me.name)))
    throw new Error("bán rồi mà tên chủ vẫn còn");
});

/* Lỗi đã gặp khi chơi thật qua cloudflared: ở cửa sổ người chơi KHÁC, quân
   không đi mà hiện luôn ở ô mới. Hai nguyên nhân, test cả hai.

   Harness này để requestAnimationFrame không gọi callback, nên hoạt ảnh vừa
   bắt đầu là đứng lại ngay — đúng thứ cần: nếu sync() chạy hoạt ảnh thì quân
   vẫn còn ở ô cũ, nếu sync() đặt thẳng thì quân nhảy sang ô mới. */
T("state báo quân sang ô khác thì CHẠY hoạt ảnh, không đặt thẳng vào ô mới", () => {
  API.setNP(3); API.newGame(); API.B3.rebuildPawns(); API.B3.sync();
  const S = API.getS();
  const g = sprites()[0];
  if (!g) throw new Error("không tìm được quân");
  S.players[0].pos = 0;
  API.B3.sync();
  const at0 = g.position.clone();
  const far = API.tilePose(5);
  // state mới từ máy khác: quân đã ở ô 5
  S.players[0].pos = 5;
  API.B3.sync();
  const d0 = g.position.distanceTo(at0);
  const d5 = Math.hypot(g.position.x - far.x, g.position.z - far.z);
  if (d5 < d0)
    throw new Error("quân nhảy thẳng sang ô 5 (cách ô cũ " + d0.toFixed(2) +
                    ", cách ô mới " + d5.toFixed(2) + ") — mất hoạt ảnh đi bộ");
});

T("nhận state mà danh sách người chơi không đổi thì KHÔNG dựng lại quân", () => {
  API.setNP(3); API.newGame(); API.B3.rebuildPawns(); API.B3.sync();
  const before = sprites()[0];
  API.B3.rebuildPawns();          // y như applyRoom() gọi mỗi lần nhận state
  const after = sprites()[0];
  if (after !== before)
    throw new Error("quân bị xoá rồi dựng lại — mesh mới nên không còn hoạt ảnh nào để chạy");
});

T("đổi số người chơi thì vẫn dựng lại quân", () => {
  API.setNP(3); API.newGame(); API.B3.rebuildPawns();
  const before = sprites()[0];
  API.setNP(5); API.newGame(); API.B3.rebuildPawns();
  if (sprites().length !== 5) throw new Error("có " + sprites().length + " quân, cần 5");
  if (sprites()[0] === before) throw new Error("không dựng lại dù đã đổi số người");
});

/* Kích thước quân cờ phải vừa khít chỗ dành cho nó. Đổi dáng quân (hay sau này
   gắn model .glb) mà lệch mấy số này là quân lún xuống bàn, đè nhãn tên, hoặc
   tràn sang ô bên cạnh.

   Đo trong hệ toạ độ RIÊNG của quân. Dùng matrixWorld là cộng luôn vị trí quân
   đang đứng trên bàn (tới ±10.7) và số ra vô nghĩa — đã mắc đúng lỗi này. */
T("tám quân đều đứng trên đế, vừa ô, không đè nhãn tên", () => {
  API.setNP(8); API.newGame(); API.B3.rebuildPawns();
  const gs = sprites();
  if (gs.length !== 8) throw new Error("có " + gs.length + " quân");
  const hs = [];
  gs.forEach((g, i) => {
    const than = g.children.filter(c => c.type === "Mesh" &&
      !(c.geometry.type === "CylinderGeometry" && c.geometry.parameters.height === 0.11));
    if (!than.length) throw new Error("quân " + i + " không có thân");
    const box = new THREE.Box3();
    for (const m of than) {
      m.updateMatrix();
      m.geometry.computeBoundingBox();
      box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix));
    }
    const bk = Math.max(Math.abs(box.max.x), Math.abs(box.min.x),
                        Math.abs(box.max.z), Math.abs(box.min.z));
    if (Math.abs(box.min.y - 0.10) > 0.02)
      throw new Error("quân " + i + " có đáy ở y=" + box.min.y.toFixed(3) + ", cần .10 (mặt đế)");
    if (box.max.y > 0.88)
      throw new Error("quân " + i + " cao " + box.max.y.toFixed(3) + ", đè nhãn tên ở 1.12");
    if (bk > 0.28)
      throw new Error("quân " + i + " rộng bán kính " + bk.toFixed(3) + ", tràn khỏi chỗ");
    hs.push(box.max.y.toFixed(2));
  });
  // bóng dáng phải khác nhau: màu không phân biệt nổi dưới mù màu (xem TIEN-TRINH)
  if (new Set(hs).size < 5)
    throw new Error("tám quân chỉ có " + new Set(hs).size + " chiều cao khác nhau, nhìn sẽ na ná");
});

/* Dời bàn cờ phải theo HƯỚNG MÀN HÌNH: "phải" luôn là phải trên màn hình dù
   bàn cờ đang xoay hướng nào. Phép lượng giác chỗ này dễ sai mà mắt khó thấy —
   nhìn qua vẫn thấy "nó có dời" nên tưởng đúng.
   Cách kiểm không phụ thuộc vào công thức trong nguồn: dời phải, XOAY 90°, dời
   phải lần nữa — hai lần dời phải VUÔNG GÓC nhau trong toạ độ thế giới. */
T("dời bàn cờ đi theo hướng màn hình, không theo trục thế giới", () => {
  const a0 = API.B3.camAt;
  API.B3.pan(1, 0);
  const a1 = API.B3.camAt;
  const d0 = { x: a1.x - a0.x, z: a1.z - a0.z };
  const len0 = Math.hypot(d0.x, d0.z);
  if (len0 < 1e-6) throw new Error("dời phải mà điểm nhìn không nhúc nhích");

  elements["camR"].onclick();            // xoay 90°
  const b0 = API.B3.camAt;
  API.B3.pan(1, 0);
  const b1 = API.B3.camAt;
  const d1 = { x: b1.x - b0.x, z: b1.z - b0.z };
  const len1 = Math.hypot(d1.x, d1.z);
  if (len1 < 1e-6) throw new Error("sau khi xoay thì dời phải không ăn");

  const cos = (d0.x * d1.x + d0.z * d1.z) / (len0 * len1);
  if (Math.abs(cos) > 0.02)
    throw new Error("xoay 90° rồi mà hai lần dời phải lệch nhau " +
      (Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI).toFixed(1) +
      "°, cần 90° — đang dời theo trục thế giới chứ không theo màn hình");
});

T("dời mãi cũng không bay ra ngoài bàn cờ", () => {
  for (let k = 0; k < 200; k++) API.B3.pan(1, 1);
  const a = API.B3.camAt;
  if (Math.abs(a.x) > 11.01 || Math.abs(a.z) > 11.01)
    throw new Error("điểm nhìn trôi ra (" + a.x.toFixed(1) + "," + a.z.toFixed(1) +
      "), trần là ±11");
  elements["camF"].onclick();            // về góc mặc định, trả lại cho test sau
  const b = API.B3.camAt;
  if (Math.abs(b.x) > 1e-6 || Math.abs(b.z) > 1e-6)
    throw new Error("nút về góc mặc định không đưa điểm nhìn về giữa bàn");
});

/* Màu quân phải lấy theo MÀU NGƯỜI CHƠI CHỌN, không theo số ghế. Lấy theo số
   ghế thì ai chọn màu khác mặc định sẽ thấy quân cờ một màu còn bảng xếp hạng
   (dùng p.cv) một màu — chơi 4 người là lộ. */
T("màu quân theo màu đã chọn, không theo số ghế", () => {
  API.setNP(4); API.newGame();
  const S = API.getS();
  // cố tình cho màu lệch hẳn số ghế
  const chon = [5, 7, 2, 0];
  S.players.forEach((p, k) => { p.cv = "--p" + (chon[k] + 1); });
  API.B3.rebuildPawns();
  const gs = sprites();
  if (gs.length !== 4) throw new Error("có " + gs.length + " quân");
  gs.forEach((g, k) => {
    const m = g.children.find(c => c.type === "Mesh" && c.material && c.material.color);
    if (!m) throw new Error("quân " + k + " không có mesh màu");
    const want = new THREE.Color(TOK["--p" + (chon[k] + 1)]).getHexString();
    const got = m.material.color.getHexString();
    if (got !== want)
      throw new Error("quân ghế " + k + " chọn màu p" + (chon[k] + 1) + " (#" + want +
        ") mà ra #" + got + " — đang lấy màu theo số ghế");
  });
});

// ===== luồng bấm vào chồng thẻ để rút =====
const CAN = elements["canvas3d"];
const clickAt = (x, y) => {
  CAN.dispatch("pointerdown", { clientX: x, clientY: y, pointerId: 1 });
  CAN.dispatch("pointerup", { clientX: x, clientY: y, pointerId: 1 });
};
const screenOf = v => {
  // trong trình duyệt, renderer.render() tự cập nhật matrixWorld mỗi khung;
  // test tắt requestAnimationFrame nên phải tự gọi, không thì tia bắn lệch
  // trong trình duyệt, renderer.render() tự cập nhật ma trận cả scene mỗi
  // khung vẽ; test tắt requestAnimationFrame nên phải tự gọi, không thì
  // Raycaster bắn vào ma trận cũ và không trúng gì (0 vs 5 lần trúng)
  if (sceneRef) sceneRef.updateMatrixWorld(true);
  camRef.updateMatrixWorld(true);
  const p = v.clone().project(camRef);
  return [(p.x + 1) / 2 * 380, (1 - p.y) / 2 * 520];
};
const deckList = () => (sceneRef ? sceneRef.children : []).filter(
  o => o && o.type === "Group" && o.children.length === 5 &&
       o.children.some(c => c.geometry && c.geometry.type === "PlaneGeometry"));
const settled = pr => { let v = false; pr.then(() => { v = true; }); return () => v; };
const tick = ms => new Promise(r => setTimeout(r, ms));

/* Chiều dời trên MÀN HÌNH. Phép kiểm vuông góc ở trên không bắt được lỗi lật
   trên/dưới (hai hướng ngược nhau vẫn vuông góc với trái/phải) — và đúng là
   nó đã lọt: bấm xuống thì bàn cờ chạy lên.

   Cách kiểm: lấy một điểm ở nửa XA của bàn cờ. Camera nhìn chếch xuống nên
   điểm đó nằm PHÍA TRÊN tâm màn hình. Bấm "lên" là nhìn về phía xa, điểm đó
   phải TỤT XUỐNG gần tâm hơn. Gọi thẳng onclick của nút để kiểm cả dây nối. */
T("bấm lên thì nhìn về phía trên màn hình, bấm xuống thì ngược lại", () => {
  elements["camF"].onclick();                       // về góc mặc định
  const xa = new THREE.Vector3(0, 0, -6);           // nửa xa của bàn cờ
  const y0 = screenOf(xa)[1];

  elements["panU"].onclick();
  const y1 = screenOf(xa)[1];
  if (!(y1 > y0 + 1))
    throw new Error("bấm LÊN mà điểm ở nửa xa không tụt xuống gần tâm (" +
      y0.toFixed(1) + " -> " + y1.toFixed(1) + ") — chiều đang bị lật");

  elements["panD"].onclick();
  elements["panD"].onclick();
  const y2 = screenOf(xa)[1];
  if (!(y2 < y1 - 1))
    throw new Error("bấm XUỐNG mà không đi ngược lại (" +
      y1.toFixed(1) + " -> " + y2.toFixed(1) + ")");

  elements["camF"].onclick();                       // trả lại cho test sau
});

T("bấm phải thì nhìn về phía phải màn hình", () => {
  elements["camF"].onclick();
  const ben = new THREE.Vector3(6, 0, 0);           // nửa phải của bàn cờ
  const x0 = screenOf(ben)[0];
  elements["panR"].onclick();
  const x1 = screenOf(ben)[0];
  if (!(x1 < x0 - 1))
    throw new Error("bấm PHẢI mà điểm ở nửa phải không dịch vào giữa (" +
      x0.toFixed(1) + " -> " + x1.toFixed(1) + ")");
  elements["camF"].onclick();
});

(async () => {
  await (async () => {
    try {
      API.setNP(3); API.newGame(); API.renderAll();
      if (!camRef) throw new Error("không bắt được camera");
      const ds = deckList();
      if (ds.length !== 2) throw new Error("thấy " + ds.length + " chồng thẻ, cần 2");
      console.log("  OK   nhận diện đúng 2 chồng thẻ trong scene"); pass++;
    } catch (e) { console.log("  FAIL nhận diện chồng thẻ -> " + e.message); fail++; }

    try {
      const d = deckList().find(x => x.position.x < 0);
      const done = settled(API.B3.armDeck(true));
      const [x, y] = screenOf(d.position.clone().setY(0.2));
      clickAt(x, y);
      await tick(50);
      if (!done()) throw new Error("bấm đúng chồng thẻ mà vẫn chờ");
      console.log("  OK   bấm vào chồng thẻ thì rút được"); pass++;
    } catch (e) { console.log("  FAIL bấm đúng chồng thẻ -> " + e.message); fail++; }

    try {
      const done = settled(API.B3.armDeck(false));
      clickAt(4, 4);                     // ngoài bàn cờ
      await tick(50);
      if (done()) throw new Error("bấm ra ngoài mà vẫn rút");
      console.log("  OK   bấm ra ngoài thì không rút"); pass++;
    } catch (e) { console.log("  FAIL bấm ra ngoài -> " + e.message); fail++; }

    try {
      const d = deckList().find(x => x.position.x < 0);
      const done = settled(API.B3.armDeck(true));
      const [x, y] = screenOf(d.position.clone().setY(0.2));
      CAN.dispatch("pointerdown", { clientX: x, clientY: y, pointerId: 1 });
      CAN.dispatch("pointermove", { clientX: x + 45, clientY: y + 30, pointerId: 1 });
      CAN.dispatch("pointerup", { clientX: x + 45, clientY: y + 30, pointerId: 1 });
      await tick(50);
      if (done()) throw new Error("kéo xoay bị tính thành bấm");
      console.log("  OK   kéo xoay bàn cờ không bị tính là bấm rút"); pass++;
    } catch (e) { console.log("  FAIL kéo xoay -> " + e.message); fail++; }

    /* Dấu × đóng thẻ. Nút "Xong" ở thanh dưới đã bỏ, nên đây là cách đóng
       duy nhất bằng chuột — phải chắc nó bấm được.

       Phải tạm bật prefers-reduced-motion: drawCard() khi không có RM sẽ chờ
       hoạt ảnh bay 840ms, mà harness tắt requestAnimationFrame nên nó treo.
       Có RM thì nó đặt thẳng lá thẻ ra trước camera, mặt nội dung hướng về
       người xem — đúng tư thế lúc người chơi thật bấm dấu ×. */
    const realMM = global.matchMedia;
    const rmOn = () => { global.matchMedia =
      q => ({ matches: /reduced-motion/.test(String(q)), addEventListener() {} }); };
    const rmOff = () => { global.matchMedia = realMM; };
    const flyGroup = () => {
      let g = null;
      if (sceneRef) sceneRef.traverse(o => { if (o && o.userData && o.userData.closeBtn) g = o; });
      return g;
    };

    try {
      rmOn();
      await API.B3.drawCard(true, "Thẻ thử dấu ×");
      const gp = flyGroup();
      if (!gp) throw new Error("không tìm được lá thẻ đang giữ");
      const xb = gp.userData.closeBtn;
      const body = gp.children.find(c => c.type === "Mesh" && c.geometry.type === "BoxGeometry");
      if (!xb || !body) throw new Error("thiếu dấu × hoặc thân thẻ");
      if (xb.parent !== body) throw new Error("dấu × không gắn vào thân thẻ");
      const pr = body.geometry.parameters;
      // mặt nội dung là mặt −Y của hộp; dấu × phải NỔI RA NGOÀI nó mới thấy được
      if (!(xb.position.y < -pr.height / 2))
        throw new Error("dấu × nằm trong/sau thân thẻ (y=" + xb.position.y.toFixed(3) +
                        ", mặt nội dung ở " + (-pr.height / 2).toFixed(3) + ")");
      // và phải ở GÓC, không phải giữa thẻ
      if (Math.abs(xb.position.x) < pr.width * 0.3 || Math.abs(xb.position.z) < pr.depth * 0.3)
        throw new Error("dấu × không ở góc: x=" + xb.position.x.toFixed(2) +
                        " z=" + xb.position.z.toFixed(2));
      await API.B3.dismissCard();
      rmOff();
      console.log("  OK   lá thẻ có dấu × nổi trên mặt nội dung, ở góc thẻ"); pass++;
    } catch (e) { rmOff(); console.log("  FAIL dấu × trên thẻ -> " + e.message); fail++; }

    try {
      rmOn();
      await API.B3.drawCard(false, "Thẻ thử bấm");
      const gp = flyGroup();
      const xb = gp.userData.closeBtn;
      const done = settled(API.B3.waitClose());
      // bấm vào GIỮA thẻ trước: không được đóng
      const mid = gp.getWorldPosition(new THREE.Vector3());
      const [mx, my] = screenOf(mid);
      clickAt(mx, my);
      await tick(30);
      if (done()) throw new Error("bấm giữa thẻ mà cũng đóng");
      // rồi bấm đúng dấu ×
      const [cx, cy] = screenOf(xb.getWorldPosition(new THREE.Vector3()));
      clickAt(cx, cy);
      await tick(30);
      if (!done()) throw new Error("bấm đúng dấu × mà thẻ vẫn chờ");
      await API.B3.dismissCard();
      rmOff();
      console.log("  OK   bấm dấu × thì đóng, bấm giữa thẻ thì không"); pass++;
    } catch (e) { rmOff(); console.log("  FAIL bấm dấu × -> " + e.message); fail++; }

    console.log("\n" + pass + " pass, " + fail + " fail");
    process.exit(fail ? 1 : 0);
  })();
})();
