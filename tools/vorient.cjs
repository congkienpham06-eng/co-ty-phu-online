const THREE=require("./three.min.js");
const CARD={w:2.90,d:1.98,t:.062};

const geo=new THREE.BoxGeometry(CARD.w,CARD.t,CARD.d);
const pos=geo.attributes.position, uv=geo.attributes.uv;
// group materialIndex 3 = mat -Y = mat noi dung the
const grp=geo.groups.find(g=>g.materialIndex===3);
const idx=geo.index;
const vs=[];
for(let i=grp.start;i<grp.start+grp.count;i++){
  const v=idx.getX(i);
  vs.push({p:new THREE.Vector3(pos.getX(v),pos.getY(v),pos.getZ(v)),
           u:uv.getX(v), v:uv.getY(v)});
}
// huong local ung voi u tang va v tang (giai he bang 2 cap diem xa nhau)
function dirFor(key){
  let best=null,bd=0;
  for(const a of vs) for(const b of vs){
    const d=b[key]-a[key];
    if(d>bd+1e-6){ bd=d; best=b.p.clone().sub(a.p).normalize(); }
  }
  return best;
}
const uDir=dirFor("u"), vDir=dirFor("v");
// flipY=true (mac dinh): dong tren cua ANH ung voi v=1 => "len cua anh" = +vDir
console.log("Mặt nội dung (-Y) trong hệ mesh:");
console.log("  ảnh sang phải -> ("+uDir.toArray().map(x=>x.toFixed(2)).join(",")+")");
console.log("  ảnh lên trên  -> ("+vDir.toArray().map(x=>x.toFixed(2)).join(",")+")");

// mesh quay +90 quanh X, group dat theo qEnd
const gp=new THREE.Object3D();
const mesh=new THREE.Object3D(); mesh.rotation.x=Math.PI/2; gp.add(mesh);
const r=33,th=0,ph=.95;
const cam=new THREE.PerspectiveCamera(42,4/3,.5,220);
cam.position.set(r*Math.sin(ph)*Math.sin(th),r*Math.cos(ph),r*Math.sin(ph)*Math.cos(th));
cam.lookAt(0,0,0); cam.updateMatrixWorld(true);

const dir=new THREE.Vector3(0,0,0).sub(cam.position).normalize();
const pEnd=cam.position.clone().add(dir.clone().multiplyScalar(8));
const aim=new THREE.Object3D();
aim.position.copy(pEnd); aim.lookAt(cam.position); aim.rotateY(Math.PI);
gp.position.copy(pEnd); gp.quaternion.copy(aim.quaternion);
gp.updateMatrixWorld(true);

const M=new THREE.Matrix4().extractRotation(mesh.matrixWorld);
const wRight=uDir.clone().applyMatrix4(M).normalize();
const wUp=vDir.clone().applyMatrix4(M).normalize();

const camM=new THREE.Matrix4().extractRotation(cam.matrixWorld);
const sRight=new THREE.Vector3(1,0,0).applyMatrix4(camM).normalize();
const sUp=new THREE.Vector3(0,1,0).applyMatrix4(camM).normalize();

const dR=wRight.dot(sRight), dU=wUp.dot(sUp);
console.log("\nChiếu lên trục màn hình:");
console.log("  ảnh-phải · màn-phải = "+dR.toFixed(3)+"  => "+(dR>.8?"ĐÚNG":dR<-.8?"LỘN GƯƠNG (chữ ngược)":"xoay chéo"));
console.log("  ảnh-lên  · màn-lên  = "+dU.toFixed(3)+"  => "+(dU>.8?"ĐÚNG":dU<-.8?"LỘN ĐẦU (chữ lộn ngược)":"xoay chéo"));

// thu cac phuong an sua
console.log("\nThử các cách sửa (quay thêm quanh trục cục bộ của group):");
for(const [name,fn] of [
  ["rotateZ(PI)",   o=>o.rotateZ(Math.PI)],
  ["rotateX(PI)",   o=>o.rotateX(Math.PI)],
  ["lookAt + rotateX(PI) thay vì rotateY(PI)", null],
]){
  if(!fn) continue;
  const g2=new THREE.Object3D(); const m2=new THREE.Object3D(); m2.rotation.x=Math.PI/2; g2.add(m2);
  g2.position.copy(pEnd); g2.quaternion.copy(aim.quaternion); fn(g2); g2.updateMatrixWorld(true);
  const M2=new THREE.Matrix4().extractRotation(m2.matrixWorld);
  const R=uDir.clone().applyMatrix4(M2).normalize(), U=vDir.clone().applyMatrix4(M2).normalize();
  const nrm=new THREE.Vector3(0,-1,0).applyMatrix4(M2).normalize();
  const toCam=cam.position.clone().sub(pEnd).normalize();
  console.log("  "+name.padEnd(12)+" phải="+R.dot(sRight).toFixed(2)+
    " lên="+U.dot(sUp).toFixed(2)+" mặt·camera="+nrm.dot(toCam).toFixed(2)+
    ((R.dot(sRight)>.8&&U.dot(sUp)>.8&&nrm.dot(toCam)>.8)?"   <<< ĐÚNG CẢ BA":""));
}
// phuong an doi lookAt: quay quanh X thay vi Y
const g3=new THREE.Object3D(); const m3=new THREE.Object3D(); m3.rotation.x=Math.PI/2; g3.add(m3);
const aim2=new THREE.Object3D(); aim2.position.copy(pEnd); aim2.lookAt(cam.position); aim2.rotateX(Math.PI);
g3.position.copy(pEnd); g3.quaternion.copy(aim2.quaternion); g3.updateMatrixWorld(true);
const M3=new THREE.Matrix4().extractRotation(m3.matrixWorld);
const R3=uDir.clone().applyMatrix4(M3).normalize(), U3=vDir.clone().applyMatrix4(M3).normalize();
const n3=new THREE.Vector3(0,-1,0).applyMatrix4(M3).normalize();
const toCam=cam.position.clone().sub(pEnd).normalize();
console.log("  "+"aim.rotateX(PI)".padEnd(12)+" phải="+R3.dot(sRight).toFixed(2)+
  " lên="+U3.dot(sUp).toFixed(2)+" mặt·camera="+n3.dot(toCam).toFixed(2)+
  ((R3.dot(sRight)>.8&&U3.dot(sUp)>.8&&n3.dot(toCam)>.8)?"   <<< ĐÚNG CẢ BA":""));
