// dung dung cong thuc trong game
function gridOf(k){ return {cols:k<=3?k:Math.ceil(k/2), rows:k<=3?1:2}; }
function pawnScale(n){
  const {cols,rows}=gridOf(n);
  const dx=1.58/cols, dz=(rows===1?.9:.85)/rows;
  return Math.max(.42,Math.min(1,Math.min(dx,dz)/.78));
}
function pawnSlot(k,slot){
  const {cols,rows}=gridOf(k);
  const r=Math.floor(slot/cols), c=slot%cols;
  return [-.79+1.58*(c+.5)/cols, rows===1?.52:(.15+.85*(r+.5)/rows)];
}
const BASE_D=0.72;         // duong kinh de quan (ban kinh .36)
const TILE_W=1.8, TILE_HALF_D=1.3;
console.log("  n  cỡ quân  cột×hàng  đ.kính  khe nhỏ nhất  vừa ô?");
console.log("  "+"-".repeat(58));
let bad=0;
for(let n=2;n<=8;n++){
  const sc=pawnScale(n), d=BASE_D*sc;
  const {cols,rows}=gridOf(n);
  const pts=Array.from({length:n},(_,i)=>pawnSlot(n,i));
  let minGap=Infinity;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    const dist=Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]);
    minGap=Math.min(minGap,dist-d);
  }
  const fitX=pts.every(p=>Math.abs(p[0])+d/2<=TILE_W/2+1e-9);
  const fitZ=pts.every(p=>p[1]+d/2<=TILE_HALF_D && p[1]-d/2>=-TILE_HALF_D);
  const ok=minGap>-1e-9&&fitX&&fitZ;
  if(!ok) bad++;
  console.log("  "+String(n).padEnd(3)+sc.toFixed(2).padEnd(9)+
    (cols+"×"+rows).padEnd(10)+d.toFixed(2).padEnd(8)+
    minGap.toFixed(3).padEnd(14)+
    (ok?"vừa":"TRÀN"+(fitX?"":" ngang")+(fitZ?"":" dọc")+(minGap<0?" / CHỒNG":"")));
}
console.log(bad?"\n  !! "+bad+" trường hợp lỗi":"\n  Cả 7 cấu hình 2–8 người đều vừa ô, không chồng nhau");
