import * as M from "./sim.mjs";
M.newGame(); const S=M.getS(); M.tapModal();
const p=S.players[0];
[1,3,6,8,9,5,12,21,23,24].forEach(i=>{S.props[i].own=0;});
S.props[6].houses=2; S.props[8].houses=2; S.props[23].mortg=true;
M.doBorrow(p,250);
p.debts.push({to:1,amount:300,rate:.14,bornGo:0,reason:"thuê"});
p.cash=120;
let ok=0,fail=0;
const BAD=/undefined|NaN|\[object/;
async function T(name,fn,noHtml){
  try{
    await fn();
    if(!noHtml){
      const h=M.getCapture()||"";
      if(h.length<200) throw new Error("html quá ngắn ("+h.length+")");
      const m=h.match(BAD);
      if(m) throw new Error("html chứa '"+m[0]+"'");
      console.log("  OK   "+name+"  ("+h.length+" ký tự)");
    } else console.log("  OK   "+name);
    ok++;
  }catch(e){ console.log("  FAIL "+name+" -> "+e.message); fail++; }
}
await T("Luật chơi", ()=>M.openRules());
await T("Quản lý tài sản", ()=>M.openManage());
await T("Huy động vốn — nợ người chơi (có tùy chọn hoãn)", ()=>{M.humanRaise(p,900,true,{creditor:1},"Minh");});
await T("Huy động vốn — nợ ngân hàng (không hoãn)", ()=>{M.humanRaise(p,600,false,{},"ngân hàng");});
await T("Mua đất trống", ()=>{M.offerBuy(p,11);});
const q=S.players[2]; q.cash=10;
await T("Huy động vốn khi trắng tay", ()=>{M.humanRaise(q,500,false,{},"ngân hàng");});
await T("Quyền xây: chỉ cần dừng vào ô của mình", ()=>{
  S.buildAt=6;                                   // đang đứng ở Cao Bằng (1/3 bộ Xanh nhạt)
  if(!M.canBuild(p,6)) throw new Error("1 ô lẻ phải xây được rồi mới đúng luật mới");
  if(M.canBuild(p,8)) throw new Error("ô không đứng vào thì không được xây");
  S.props[6].houses=5;
  if(M.canBuild(p,6)) throw new Error("đã biệt thự mà vẫn cho xây");
  if(M.buildBlock(p,6)!=="đã đạt trần biệt thự") throw new Error("lý do sai: "+M.buildBlock(p,6));
  S.props[6].houses=1; S.props[6].mortg=true;
  if(M.canBuild(p,6)) throw new Error("ô thế chấp không được xây");
  S.props[6].mortg=false;
  if(!M.canSellHouse(p,6)) throw new Error("phải bán được công trình ở ô lẻ");
  S.buildAt=-1;
  if(M.canBuild(p,6)) throw new Error("không dừng vào ô nào thì không xây được");
}, true);
await T("Phá sản: phá dỡ + đóng băng + giải phóng", async()=>{
  const n=M.getS().props.filter(x=>x.own===0).length;
  await M.bankrupt(p,1);
  const ps=M.getS().props;
  if(ps.some(x=>x.own===0)) throw new Error("còn đất chưa giải phóng");
  const fz=ps.filter(x=>x.frozen>S.turnNo);
  if(fz.length!==n) throw new Error("đóng băng "+fz.length+"/"+n+" ô");
  if(fz.some(x=>x.houses>0)) throw new Error("công trình chưa bị phá dỡ");
}, true);
console.log("\n"+ok+" pass, "+fail+" fail");
