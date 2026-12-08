const THREE=require("./three.min.js");
const CARD={w:2.90,d:1.98,t:.062};
const deckRotY=-Math.PI/4+Math.PI/2;
const deckPos=new THREE.Vector3(-4.3,0,-4.3);

// camera như lúc chơi: r=33, th=0, ph=.95
const r=33,th=0,ph=.95;
const cam=new THREE.PerspectiveCamera(42,4/3,.5,220);
cam.position.set(r*Math.sin(ph)*Math.sin(th), r*Math.cos(ph), r*Math.sin(ph)*Math.cos(th));
cam.lookAt(0,0,0);

const gp=new THREE.Object3D();
// mesh con quay +90° quanh X: +Y mesh -> +Z group, -Y mesh -> -Z group
const mesh=new THREE.Object3D(); mesh.rotation.x=Math.PI/2; gp.add(mesh);

function axesOf(o){
  gp.updateMatrixWorld(true);        // phải cập nhật TỪ GỐC, không thì group bị bỏ qua
  const m=new THREE.Matrix4().extractRotation(o.matrixWorld);
  return {
    back: new THREE.Vector3(0,1,0).applyMatrix4(m).normalize(),   // mặt lưng (+Y mesh)
    face: new THREE.Vector3(0,-1,0).applyMatrix4(m).normalize()   // mặt nội dung (-Y mesh)
  };
}

// --- trạng thái xuất phát
gp.position.copy(deckPos); gp.position.y=CARD.t*4;
gp.rotation.set(0,0,0); gp.rotateY(deckRotY); gp.rotateX(-Math.PI/2);
const qStart=gp.quaternion.clone();
let a=axesOf(mesh);
console.log("XUẤT PHÁT (nằm trên chồng thẻ):");
console.log("  mặt lưng hướng   ("+a.back.toArray().map(v=>v.toFixed(2)).join(", ")+")  => "+
  (a.back.y>.95?"CHĨA LÊN TRỜI, thấy lưng thẻ — đúng":"SAI"));
console.log("  mặt nội dung     ("+a.face.toArray().map(v=>v.toFixed(2)).join(", ")+")  => "+
  (a.face.y<-.95?"úp xuống bàn, chưa thấy — đúng":"SAI"));

// --- trạng thái đích
const dir=new THREE.Vector3(0,0,0).sub(cam.position).normalize();
const pEnd=cam.position.clone().add(dir.clone().multiplyScalar(8));
const aim=new THREE.Object3D();
aim.position.copy(pEnd); aim.lookAt(cam.position); aim.rotateY(Math.PI);
const qEnd=aim.quaternion.clone();

gp.position.copy(pEnd); gp.quaternion.copy(qEnd);
a=axesOf(mesh);
const toCam=cam.position.clone().sub(pEnd).normalize();
const dotFace=a.face.dot(toCam), dotBack=a.back.dot(toCam);
console.log("\nĐÍCH (trước mặt camera, cách 8 đv):");
console.log("  hướng tới camera ("+toCam.toArray().map(v=>v.toFixed(2)).join(", ")+")");
console.log("  mặt nội dung · camera = "+dotFace.toFixed(3)+"  => "+
  (dotFace>.98?"QUAY ĐÚNG VÀO NGƯỜI XEM":"LỆCH"));
console.log("  mặt lưng · camera     = "+dotBack.toFixed(3)+"  => "+
  (dotBack<-.98?"quay ra sau, không thấy — đúng":"SAI"));

// --- giữa đường có bị lật hụt không
console.log("\nGIỮA ĐƯỜNG BAY (kiểm tra lật mượt, không quay ngược):");
for(const e of [0,.25,.5,.75,1]){
  gp.quaternion.copy(qStart).slerp(qEnd,e);
  const x=axesOf(mesh);
  console.log("  e="+e.toFixed(2)+"  nội dung·camera = "+x.face.dot(toCam).toFixed(3));
}

// --- the co lot khung hinh khong
const vh=2*8*Math.tan(42/2*Math.PI/180);
console.log("\nKHUNG HÌNH ở khoảng cách 8 đv: cao "+vh.toFixed(2)+" đv, rộng "+(vh*4/3).toFixed(2));
console.log("  thẻ "+CARD.w+"×"+CARD.d+" => chiếm "+Math.round(CARD.d/vh*100)+
  "% chiều cao, "+Math.round(CARD.w/(vh*4/3)*100)+"% chiều rộng  "+
  (CARD.w<vh*4/3&&CARD.d<vh?"=> vừa khung":"=> TRÀN KHUNG"));
