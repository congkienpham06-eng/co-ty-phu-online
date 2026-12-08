const THREE=require("./three.min.js");
const CARD={w:2.90,d:1.98,t:.062};
const geo=new THREE.BoxGeometry(CARD.w,CARD.t,CARD.d);
const pos=geo.attributes.position, uv=geo.attributes.uv, idx=geo.index;
function faceDirs(matIndex){
  const g=geo.groups.find(x=>x.materialIndex===matIndex), vs=[];
  for(let i=g.start;i<g.start+g.count;i++){
    const v=idx.getX(i);
    vs.push({p:new THREE.Vector3(pos.getX(v),pos.getY(v),pos.getZ(v)),u:uv.getX(v),v:uv.getY(v)});
  }
  const d=k=>{let b=null,bd=0;for(const a of vs)for(const c of vs){const t=c[k]-a[k];
    if(t>bd+1e-6){bd=t;b=c.p.clone().sub(a.p).normalize();}}return b;};
  return {right:d("u"), up:d("v")};
}
const FACE=faceDirs(3), BACK=faceDirs(2);   // 3 = -Y noi dung, 2 = +Y lung the

const r=33,th=0,ph=.95;
const cam=new THREE.PerspectiveCamera(42,4/3,.5,220);
cam.position.set(r*Math.sin(ph)*Math.sin(th),r*Math.cos(ph),r*Math.sin(ph)*Math.cos(th));
cam.lookAt(0,0,0); cam.updateMatrixWorld(true);
const camM=new THREE.Matrix4().extractRotation(cam.matrixWorld);
const sRight=new THREE.Vector3(1,0,0).applyMatrix4(camM).normalize();
const sUp=new THREE.Vector3(0,1,0).applyMatrix4(camM).normalize();

const deckRotY=-Math.PI/4+Math.PI/2, deckPos=new THREE.Vector3(-4.3,0,-4.3);
const gp=new THREE.Object3D(); const mesh=new THREE.Object3D();
mesh.rotation.x=Math.PI/2; gp.add(mesh);

gp.position.copy(deckPos); gp.position.y=CARD.t*4;
gp.rotation.set(0,0,0); gp.rotateY(deckRotY); gp.rotateX(-Math.PI/2);
const qStart=gp.quaternion.clone();

const dir=new THREE.Vector3(0,0,0).sub(cam.position).normalize();
const pEnd=cam.position.clone().add(dir.clone().multiplyScalar(8));
const aim=new THREE.Object3D();
aim.position.copy(pEnd); aim.lookAt(cam.position); aim.rotateX(Math.PI);
const qEnd=aim.quaternion.clone();

function probe(q,p,f){
  gp.quaternion.copy(q); gp.position.copy(p); gp.updateMatrixWorld(true);
  const M=new THREE.Matrix4().extractRotation(mesh.matrixWorld);
  const R=f.right.clone().applyMatrix4(M).normalize();
  const U=f.up.clone().applyMatrix4(M).normalize();
  const n=new THREE.Vector3(0,matSign(f),0).applyMatrix4(M).normalize();
  return {R:R.dot(sRight),U:U.dot(sUp),n};
}
function matSign(f){ return f===FACE?-1:1; }

const toCam=cam.position.clone().sub(pEnd).normalize();
const a=probe(qEnd,pEnd,FACE);
console.log("ĐÍCH — mặt nội dung trước camera:");
console.log("  chữ sang phải : "+a.R.toFixed(3)+(a.R>.9?"  ĐÚNG":"  SAI"));
console.log("  chữ lên trên  : "+a.U.toFixed(3)+(a.U>.9?"  ĐÚNG — chữ đứng thẳng":"  SAI"));
console.log("  mặt·camera    : "+a.n.dot(toCam).toFixed(3)+(a.n.dot(toCam)>.9?"  quay đúng vào người xem":"  SAI"));

const b=probe(qStart,deckPos,BACK);
const up=new THREE.Vector3(0,1,0);
console.log("\nXUẤT PHÁT — lưng thẻ nằm trên chồng:");
console.log("  lưng chĩa lên : "+b.n.dot(up).toFixed(3)+(b.n.dot(up)>.9?"  ĐÚNG":"  SAI"));

console.log("\nĐƯỜNG BAY — mặt nội dung quay dần về camera:");
const q=new THREE.Quaternion();
let prev=-2, mono=true;
for(const e of [0,.2,.4,.6,.8,1]){
  q.copy(qStart).slerp(qEnd,e);
  const x=probe(q,pEnd,FACE), d=x.n.dot(toCam);
  if(d<prev-1e-6) mono=false;
  prev=d;
  console.log("  e="+e.toFixed(1)+"  mặt·camera="+d.toFixed(3)+"  chữ-lên="+x.U.toFixed(2));
}
console.log(mono?"  => lật một nhịp, không quay ngược":"  => CÓ QUAY NGƯỢC GIỮA ĐƯỜNG");
