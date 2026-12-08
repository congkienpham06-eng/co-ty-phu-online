// mo phong dung logic trong openModal/makeDraggable
function modalW(vw){ return Math.min(vw<900?540:400, vw-16); }
function modalH(vh,content){ return Math.min(content, vh-32); }   // max-height:calc(100vh - 32px)
function defaultPos(vw,vh,w,h){
  return vw<900 ? {x:(vw-w)/2, y:vh-h-14}
                : {x:vw-w-18,  y:(vh-h)/2};
}
function clamp(p,vw,vh,w,h){
  return { x:Math.max(6,Math.min(vw-w-6,p.x)), y:Math.max(6,Math.min(vh-h-6,p.y)) };
}
const CONTENT=560;   // chieu cao noi dung bang mua dat
const cases=[
  ["laptop 1440×900",1440,900],["full HD 1920×1080",1920,1080],
  ["macbook 1280×800",1280,800],["tablet dọc 768×1024",768,1024],
  ["điện thoại 390×844",390,844],["cửa sổ hẹp 420×620",420,620],
  ["cửa sổ lùn 1280×420",1280,420],["rất lùn 1100×300",1100,300]
];
let bad=0;
console.log("  màn hình".padEnd(22)+"bảng".padEnd(12)+"vị trí mặc định".padEnd(18)+"kết quả");
console.log("  "+"-".repeat(74));
for(const [n,vw,vh] of cases){
  const w=modalW(vw), h=modalH(vh,CONTENT);
  const p=clamp(defaultPos(vw,vh,w,h),vw,vh,w,h);
  const fitsX=p.x>=6&&p.x+w<=vw-6+0.01;
  const fitsY=p.y>=6&&p.y+h<=vh-6+0.01;
  const ok=fitsX&&fitsY;
  if(!ok) bad++;
  console.log("  "+n.padEnd(22)+(w+"×"+h).padEnd(12)+
    ("("+Math.round(p.x)+","+Math.round(p.y)+")").padEnd(18)+
    (ok?"nằm trong khung":"TRÀN"+(fitsX?"":" ngang")+(fitsY?"":" dọc")));
}
// keo ra ngoai bien co bi kep lai khong
console.log("\n  Kéo ra ngoài biên (laptop 1440×900, bảng 400×560):");
for(const [lbl,x,y] of [["kéo quá phải",5000,400],["kéo quá trái",-900,400],
                        ["kéo quá trên",700,-500],["kéo quá dưới",700,5000]]){
  const w=400,h=560;
  const c=clamp({x,y},1440,900,w,h);
  const inside=c.x>=6&&c.x+w<=1440-6+.01&&c.y>=6&&c.y+h<=900-6+.01;
  if(!inside) bad++;
  console.log("    "+lbl.padEnd(15)+"-> ("+Math.round(c.x)+","+Math.round(c.y)+")  "+
    (inside?"bị kẹp lại trong khung":"VẪN TRÀN"));
}
console.log(bad?"\n  !! "+bad+" trường hợp lỗi":"\n  Tất cả "+(cases.length+4)+" trường hợp đều nằm trong khung");
