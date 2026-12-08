const S2=Math.SQRT2;
const CARD={w:2.90,d:1.98,t:.062};
const ROT=-Math.PI/4+Math.PI/2;
const ca=Math.cos(ROT), sa=Math.sin(ROT);
let mx=0,mz=0;
for(const x of [CARD.w/2,-CARD.w/2]) for(const z of [CARD.d/2,-CARD.d/2]){
  mx=Math.max(mx,Math.abs(x*ca+z*sa)); mz=Math.max(mz,Math.abs(-x*sa+z*ca));
}
const rad=Math.hypot(mx,mz);
const TEXT_HALF=98/900*16.2+0.35;      // chu giua ban: truc x+z=0
const OLD={w:2.2,d:1.5};
console.log("Thẻ: "+OLD.w+"×"+OLD.d+" -> "+CARD.w+"×"+CARD.d+
  "  (+"+Math.round((CARD.w/OLD.w-1)*100)+"% dài, diện tích +"+
  Math.round((CARD.w*CARD.d/(OLD.w*OLD.d)-1)*100)+"%)");
console.log("Góc xoay: "+Math.round(ROT*180/Math.PI)+"° | chồng dày "+(CARD.t*4).toFixed(2)+" đv");
console.log("Choán ±"+mx.toFixed(2)+" x, ±"+mz.toFixed(2)+" z | bán kính "+rad.toFixed(2)+"\n");
let bad=0;
for(const [n,px,pz] of [["Cơ Hội",-4.3,-4.3],["Khí Vận",4.3,4.3]]){
  const dText=Math.abs(px+pz)/S2, gap=dText-rad-TEXT_HALF;
  const inside=Math.abs(px)+mx<8.1 && Math.abs(pz)+mz<8.1;
  if(gap<=0||!inside) bad++;
  console.log(n.padEnd(9)+"cách trục chữ "+dText.toFixed(2)+" đv => "+
    (gap>0?"không đè chữ, thừa "+gap.toFixed(2):"ĐÈ CHỮ thiếu "+(-gap).toFixed(2))+
    "  |  "+(inside?"trong vùng giữa":"TRÀN VIỀN Ô"));
}
const d=Math.hypot(8.6,8.6);
console.log("\nHai chồng cách "+d.toFixed(2)+" đv, tổng bán kính "+(rad*2).toFixed(2)+
  " => "+(d>rad*2?"không chạm":"CHỒNG NHAU"));
console.log(bad?"\n!! CÓ LỖI":"\nTất cả hợp lệ");
