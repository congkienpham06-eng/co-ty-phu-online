import * as M from "./sim.mjs";
let own=0,hou=0,cash=0,sets=0,n=0,maxRent=0,g2=0;
for(let g=0;g<60;g++){
  M.newGame(); M.setBot(); const S=M.getS(); let guard=0;
  while(S.phase!=="over" && S.round<=40 && guard++<3000){ await M.takeTurn(); if(S.phase==="over")break; M.nextTurn(); }
  const o=S.props.filter(p=>p.own!==null).length;
  const hh=S.props.reduce((s,p)=>s+p.houses,0);
  own+=o; hou+=hh; n++;
  cash+=M.alive().reduce((s,p)=>s+p.cash,0)/M.alive().length;
  const txt=S.log.map(l=>l.html).join(" ");
  g2+=(txt.match(/đủ bộ/g)||[]).length;
  const rents=[...txt.matchAll(/tiền thuê <strong>([\d.]+)\$/g)].map(m=>+m[1].replace(/\./g,""));
  if(rents.length) maxRent=Math.max(maxRent,Math.max(...rents));
}
console.log("sau 40 vòng, trung bình:");
console.log("  ô đất có chủ:",(own/n).toFixed(1),"/ 28");
console.log("  công trình xây:",(hou/n).toFixed(1));
console.log("  'đủ bộ' xảy ra:",(g2/n).toFixed(1),"lần/game");
console.log("  tiền mặt bình quân:",(cash/n).toFixed(0),"$");
console.log("  tiền thuê lớn nhất từng thu:",maxRent,"$");
