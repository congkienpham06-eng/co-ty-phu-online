/* Test xúc xắc 3D: three.js THẬT + DOM giả + ĐỒNG HỒ CHẠY.
   Khác sim3d.cjs ở chỗ đó: bên kia tắt requestAnimationFrame và để
   performance.now() luôn trả 0, nên roll3d() sẽ treo mãi không bao giờ xong.

   Điều cần chứng minh: con số do rollDice() chốt trước thì mặt ngửa lên
   phải đúng con số đó. Để khỏi tự khẳng định lại giả định của chính mình,
   test KHÔNG đọc hằng STD_N / STD_V trong nguồn. Nó suy ra từ vật thật:
     · hướng mỗi mặt  <- lấy từ thuộc tính normal của BoxGeometry
     · số nút mỗi mặt <- đếm số lần gọi arc() khi vẽ texture mặt đó
   Sai bản đồ mặt↔số hay sai phép quay in số là lộ ngay. */
const fs = require("fs");
const THREE = require("./three.min.js");

const html = fs.readFileSync("../src/ty-phu-don-bay.html", "utf8");

const rootBlock = html.slice(html.indexOf(":root{"), html.indexOf("}", html.indexOf(":root{")));
const TOK = {};
for (const m of rootBlock.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) TOK[m[1]] = m[2].trim();

// ---- canvas 2D giả, có ĐẾM SỐ NÚT: mỗi arc() là một nút xúc xắc ----
function fakeCanvas() {
  const el = { width: 300, height: 150, pips: 0 };
  const c = {
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, font: "", globalAlpha: 1,
    textAlign: "left", textBaseline: "alphabetic",
    scale() {}, translate() {}, rotate() {}, save() {}, restore() {},
    fillRect() {}, strokeRect() {}, clearRect() {},
    beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {},
    arc() { el.pips++; }, fill() {}, stroke() {}, fillText() {},
    measureText(t) { return { width: String(t).length * 19 }; },
    getImageData() {
      const h = String(c.fillStyle).replace("#", "");
      const p = i => parseInt(h.slice(i, i + 2), 16) || 0;
      return { data: [p(0), p(2), p(4), 255] };
    },
  };
  el.getContext = () => c;
  return el;
}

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

// ---- đồng hồ ảo: mỗi khung nhảy 8ms, không phải chờ thật ----
let CLOCK = 0;
global.performance = { now: () => CLOCK };
global.requestAnimationFrame = fn => { CLOCK += 8; setImmediate(fn); return 0; };
global.THREE = THREE;

THREE.WebGLRenderer = class {
  constructor() { this.shadowMap = {}; this.domElement = fakeEl("canvas3d"); }
  setPixelRatio() {} setSize() {} render() {}
};

// bắt instance camera để chiếu toạ độ 3D ra điểm trên màn hình
let camRef = null;
const RealCam = THREE.PerspectiveCamera;
THREE.PerspectiveCamera = function (...a) {
  const c = new RealCam(...a);
  camRef = c;
  return c;
};
THREE.PerspectiveCamera.prototype = RealCam.prototype;

let sceneRef = null;
const realAdd = THREE.Object3D.prototype.add;
THREE.Object3D.prototype.add = function (...o) {
  if (this.type === "Scene") sceneRef = this;
  return realAdd.apply(this, o);
};

let js = html.slice(html.indexOf("<script>", html.indexOf("three.min.js")) + 8,
                    html.lastIndexOf("</script>"));
js = js.replace(/^"use strict";/, "");
const mod = { exports: {} };
new Function("module", "exports", js + "\nmodule.exports={getS:()=>S,B3,newGame,renderAll,renderBar,setDiceMode:n=>{DICE=n;S.dice=n;}};")
  (mod, mod.exports);
const API = mod.exports;

/* ---------- đọc viên xúc xắc trong scene ---------- */
const diceIn = () => (sceneRef ? sceneRef.children : []).filter(
  o => o && o.type === "Mesh" && Array.isArray(o.material) && o.material.length === 6);

/** sáu mặt của một viên: hướng pháp tuyến (local) + số nút vẽ trên mặt đó */
function faces(mesh) {
  const g = mesh.geometry, nm = g.attributes.normal, ix = g.index;
  return g.groups.map(gr => {
    const v = ix ? ix.getX(gr.start) : gr.start;
    const tex = mesh.material[gr.materialIndex].map;
    return {
      dir: new THREE.Vector3(nm.getX(v), nm.getY(v), nm.getZ(v)).normalize(),
      pips: tex && tex.image ? tex.image.pips : -1,
    };
  });
}
/** mặt nào đang ngửa lên trời, và nó mang mấy nút */
function faceUp(mesh) {
  const up = new THREE.Vector3(0, 1, 0);
  let best = null, bestDot = -2;
  for (const f of faces(mesh)) {
    const d = f.dir.clone().applyQuaternion(mesh.quaternion).dot(up);
    if (d > bestDot) { bestDot = d; best = f; }
  }
  return { pips: best.pips, dot: bestDot };
}

const CAN = elements["canvas3d"];
const clickAt = (x, y) => {
  CAN.dispatch("pointerdown", { clientX: x, clientY: y, pointerId: 1 });
  CAN.dispatch("pointerup", { clientX: x, clientY: y, pointerId: 1 });
};
const screenOf = v => {
  // harness tắt vòng lặp vẽ nên phải tự cập nhật ma trận, không thì tia bắn lệch
  if (sceneRef) sceneRef.updateMatrixWorld(true);
  camRef.updateMatrixWorld(true);
  const p = v.clone().project(camRef);
  return [(p.x + 1) / 2 * 380, (1 - p.y) / 2 * 520];
};

// đồng hồ ảo chạy bằng setImmediate nên chờ thật một chút là đủ nhiều khung
const tick = ms => new Promise(r => setTimeout(r, ms));

let pass = 0, fail = 0;
async function T(name, fn) {
  try { await fn(); console.log("  OK   " + name); pass++; }
  catch (e) { console.log("  FAIL " + name + " -> " + e.message); fail++; }
}

(async () => {
  await T("B3 khởi tạo xong", () => {
    if (!API.B3.ready) throw new Error("B3.ready vẫn false");
  });

  await T("sáu mặt mang đủ số nút 1..6, hai mặt đối nhau cộng bằng 7", async () => {
    await API.B3.roll3d([1], true);
    const d = diceIn();
    if (d.length !== 1) throw new Error("có " + d.length + " viên trong scene");
    const fs6 = faces(d[0]);
    if (fs6.length !== 6) throw new Error(fs6.length + " mặt");
    const got = fs6.map(f => f.pips).sort((a, b) => a - b);
    if (got.join() !== "1,2,3,4,5,6") throw new Error("số nút các mặt: " + got.join());
    // mặt đối nhau = hướng ngược nhau
    for (const f of fs6) {
      const opp = fs6.find(o => o.dir.dot(f.dir) < -0.99);
      if (!opp) throw new Error("không tìm được mặt đối của mặt " + f.pips);
      if (f.pips + opp.pips !== 7)
        throw new Error("mặt " + f.pips + " đối mặt " + opp.pips + " (cần cộng = 7)");
    }
  });

  for (const v of [1, 2, 3, 4, 5, 6]) {
    await T("tung ra " + v + " thì mặt " + v + " ngửa lên", async () => {
      await API.B3.roll3d([v], false);
      const d = diceIn();
      if (d.length !== 1) throw new Error("có " + d.length + " viên");
      const u = faceUp(d[0]);
      if (u.dot < 0.999) throw new Error("mặt ngửa lệch, dot = " + u.dot.toFixed(4));
      if (u.pips !== v) throw new Error("ngửa ra mặt " + u.pips + " chứ không phải " + v);
    });
  }

  await T("hai viên: cả hai ra đúng số, nằm trên mặt bàn, không lọt khỏi vùng giữa", async () => {
    await API.B3.roll3d([2, 5], false);
    const d = diceIn();
    if (d.length !== 2) throw new Error("có " + d.length + " viên, cần 2");
    const want = [2, 5];
    const got = d.map(m => faceUp(m).pips).sort((a, b) => a - b);
    if (got.join() !== want.join()) throw new Error("ngửa ra " + got.join() + " chứ không phải 2,5");
    for (const m of d) {
      if (faceUp(m).dot < 0.999) throw new Error("viên chưa nằm phẳng");
      // nửa cạnh .46, mặt nỉ ở .03 -> tâm phải ở .49
      if (Math.abs(m.position.y - 0.49) > 0.02)
        throw new Error("tâm viên ở y=" + m.position.y.toFixed(3) + ", cần ~0.49");
      if (Math.abs(m.position.x) > 3.2 || Math.abs(m.position.z) > 3.2)
        throw new Error("viên lọt ra ngoài vùng giữa: x=" +
          m.position.x.toFixed(2) + " z=" + m.position.z.toFixed(2));
    }
  });

  await T("lượt sau dọn xúc xắc lượt trước, không cộng dồn", async () => {
    await API.B3.roll3d([3, 3], true);
    if (diceIn().length !== 2) throw new Error("còn " + diceIn().length + " viên");
    await API.B3.roll3d([4], true);
    if (diceIn().length !== 1) throw new Error("còn " + diceIn().length + " viên sau khi tung 1 cục");
    API.B3.clearDice();
    if (diceIn().length !== 0) throw new Error("clearDice() không dọn hết");
  });

  // Lỗi đã bắt được bằng mắt: bản đầu cho viên lăn tự do rồi LẬT về mặt đáp án
  // ở cuối, lật tới 180° nên nhìn thấy rõ. roll3d() trả về độ lệch lớn nhất
  // phải chỉnh ở cuối — số đó phải nhỏ tới mức không ai thấy.
  await T("không có cú lật nào ở cuối: độ chỉnh < 3 độ trong 40 cú tung", async () => {
    let worst = 0, sum = 0;
    for (let i = 0; i < 40; i++) {
      const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
      const t = await API.B3.roll3d([a, b], true);
      if (typeof t !== "number" || !isFinite(t)) throw new Error("roll3d không trả về số độ");
      sum += t; worst = Math.max(worst, t);
    }
    if (worst > 3) throw new Error("phải chỉnh tới " + worst.toFixed(1) +
      " độ ở cuối (trung bình " + (sum / 40).toFixed(2) + ") — cú lật sẽ lộ ra");
  });

  await T("viên dừng khi đã nằm sấp trên một mặt, không tựa cạnh", async () => {
    for (let i = 0; i < 25; i++) {
      await API.B3.roll3d([1 + Math.floor(Math.random() * 6)], true);
      const u = faceUp(diceIn()[0]);
      if (u.dot < 0.9999) throw new Error("viên nằm lệch, dot = " + u.dot.toFixed(5));
    }
  });

  await T("tung xong vẫn còn đúng 3 quân cờ, không đụng vào bàn", () => {
    const sprites = (sceneRef ? sceneRef.children : []).filter(
      o => o && o.type === "Group" && o.children.some(c => c.type === "Sprite"));
    if (sprites.length !== 3) throw new Error("có " + sprites.length + " quân");
  });

  /* ---- xúc xắc nằm sẵn trên bàn, và chính nó là nút tung ---- */
  await T("ngay từ đầu đã có xúc xắc trên bàn, đúng số cục đã chọn", () => {
    API.setDiceMode(2); API.newGame(); API.renderAll();
    let d = diceIn();
    if (d.length !== 2) throw new Error("chọn 2 cục mà trên bàn có " + d.length + " viên");
    API.setDiceMode(1); API.renderAll();
    d = diceIn();
    if (d.length !== 1) throw new Error("chọn 1 cục mà trên bàn có " + d.length + " viên");
    API.setDiceMode(2); API.renderAll();
    if (diceIn().length !== 2) throw new Error("đổi lại 2 cục mà không thành");
  });

  await T("viên nằm sẵn ngửa đúng mặt của lần tung gần nhất", () => {
    const S = API.getS();
    S.lastRoll = [3, 6]; API.B3.clearDice(); API.renderAll();
    const got = diceIn().map(m => faceUp(m).pips).sort((a, b) => a - b);
    if (got.join() !== "3,6") throw new Error("ngửa ra " + got.join() + " chứ không phải 3,6");
    for (const m of diceIn()) {
      if (faceUp(m).dot < 0.9999) throw new Error("viên không nằm phẳng");
      if (Math.abs(m.position.y - 0.49) > 0.02)
        throw new Error("tâm viên ở y=" + m.position.y.toFixed(3) + ", cần ~0.49");
    }
  });

  await T("bấm vào xúc xắc thì tung — và chỉ khi đang được phép", () => {
    API.setDiceMode(2); API.newGame(); API.renderAll();
    let taps = 0;
    API.B3.onDiceTap(() => { taps++; });
    const die = diceIn()[0];
    if (!die) throw new Error("không có viên nào trên bàn");
    const [x, y] = screenOf(die.getWorldPosition(new THREE.Vector3()));

    API.B3.armDice(false);
    clickAt(x, y);
    if (taps !== 0) throw new Error("chưa tới lượt mà bấm vào xúc xắc vẫn tung được");

    API.B3.armDice(true);
    clickAt(x, y);
    if (taps !== 1) throw new Error("tới lượt mà bấm vào xúc xắc không tung (" + taps + " lần)");

    // bấm ra ngoài bàn thì không tính
    API.B3.armDice(true);
    clickAt(3, 3);
    if (taps !== 1) throw new Error("bấm ra ngoài mà cũng tung");
  });

  await T("renderBar() tự bật/tắt quyền bấm xúc xắc theo lượt", () => {
    API.setDiceMode(2); API.newGame();
    const S = API.getS();         // LẤY SAU newGame: newGame() gán lại S thành object mới
    S.cur = 0; S.phase = "roll"; S.busy = false;
    API.renderBar();
    if (!API.B3.diceReady) throw new Error("tới lượt mình mà xúc xắc không bấm được");
    S.phase = "acted";
    API.renderBar();
    if (API.B3.diceReady) throw new Error("đã tung rồi mà vẫn bấm tung được");
    S.phase = "roll"; S.cur = 1;
    API.renderBar();
    if (API.B3.diceReady) throw new Error("lượt người khác mà vẫn bấm được");
  });

  /* Máy KHÁC cũng phải thấy xúc xắc lăn, không chỉ thấy kết quả hiện ra.
     Dựng lại đúng cảnh đó: state báo có cú tung mới (rollNo tăng) mà máy này
     chưa xem → sync() phải chạy hoạt ảnh, rồi dừng đúng số của cú tung ấy. */
  await T("state báo có cú tung mới thì máy này lăn lại, không đặt thẳng kết quả", async () => {
    API.setDiceMode(2); API.newGame(); API.renderAll();
    const S = API.getS();
    S.lastRoll = [2, 5]; S.rollNo = 1;
    API.B3.clearDice(); API.renderAll();          // xem cú tung thứ nhất
    await tick(2500);
    if (API.B3.diceRolling) throw new Error("cú tung đầu chưa dừng");

    // state mới từ máy khác: cùng mặt nhưng là cú tung KHÁC
    S.lastRoll = [2, 5]; S.rollNo = 2;
    API.renderAll();
    if (!API.B3.diceRolling)
      throw new Error("nhận cú tung mới mà không lăn — chỉ đặt thẳng kết quả");
    await tick(2500);
    if (API.B3.diceRolling) throw new Error("lăn mãi không dừng");
    const d = diceIn();
    const got = d.map(m => faceUp(m).pips).sort((a, b) => a - b);
    if (got.join() !== "2,5") throw new Error("lăn xong ra " + got.join() + ", cần 2,5");
  });

  await T("cùng một cú tung thì không lăn đi lăn lại", async () => {
    const S = API.getS();
    const no = S.rollNo;
    API.renderAll(); API.renderAll(); API.renderAll();
    if (API.B3.diceRolling) throw new Error("vẽ lại màn hình mà xúc xắc lăn lại từ đầu");
    if (S.rollNo !== no) throw new Error("số thứ tự cú tung tự đổi");
  });

  console.log("\n" + pass + " pass, " + fail + " fail");
  process.exit(fail ? 1 : 0);
})();
