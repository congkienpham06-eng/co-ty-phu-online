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
function fakeCtx() {
  const c = {
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, font: "", globalAlpha: 1,
    textAlign: "left", textBaseline: "alphabetic",
    scale() {}, translate() {}, rotate() {}, save() {}, restore() {},
    fillRect() {}, strokeRect() {}, clearRect() {},
    beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {},
    arc() {}, fill() {}, stroke() {}, fillText() {},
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
  const el = { width: 300, height: 150, getContext: () => el._c || (el._c = fakeCtx()) };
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
global.document = {
  documentElement: {},
  createElement: t => (t === "canvas" ? fakeCanvas() : fakeEl("tmp")),
  getElementById: fakeEl,
  addEventListener() {}, querySelectorAll: () => [], activeElement: null,
  fonts: { ready: { then() {} } },
};
global.getComputedStyle = () => ({ getPropertyValue: n => TOK[n] || "#808080" });
global.window = { innerWidth: 1400, innerHeight: 900, devicePixelRatio: 1,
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
new Function("module", "exports", js + "\nmodule.exports={getS:()=>S,B3,newGame,renderAll,setNP:n=>{NPLAYERS=n}};")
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

    console.log("\n" + pass + " pass, " + fail + " fail");
    process.exit(fail ? 1 : 0);
  })();
})();
