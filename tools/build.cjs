const fs=require("fs");
const h=fs.readFileSync("../src/ty-phu-don-bay.html","utf8");
let js=h.slice(h.indexOf("<script>")+8, h.lastIndexOf("</script>"));
js=js.replace(/^"use strict";/,"")
     
     .replace(/^\$\("scrim"\)\.addEventListener[\s\S]*?\}\);$/m,"")
     .replace(/^document\.addEventListener\("keydown"[\s\S]*?\n\}\);$/m,"")
     .replace(/^newGame\(\);\s*$/m,"");
const stub = `
// fake DOM: every property read returns another tolerant fake
const mk=()=>new Proxy(function(){},{
  get(t,k){
    if(k==="childElementCount") return 1;
    if(k==="length") return 0;
    if(k===Symbol.iterator) return [][Symbol.iterator].bind([]);
    if(k==="forEach") return ()=>{};
    if(k==="style") return {setProperty(){},removeProperty(){}};
    if(k==="dataset") return {};
    if(k==="scrollHeight"||k==="scrollTop") return 0;
    return mk();
  },
  set(){return true},
  apply(){return mk()}
});
// esc() thoat HTML bang cach set textContent roi doc innerHTML cua mot <span>.
// Proxy khoan dung o day: noi chuoi voi proxy-cua-function la nem
// "Cannot convert object to primitive value". Nen <span> tra ve do that.
const spanEl=()=>({ _t:"",
  set textContent(v){ this._t=String(v==null?"":v); },
  get textContent(){ return this._t; },
  get innerHTML(){ return this._t.replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;"); },
  set innerHTML(v){ this._t=String(v); },
});
const document={getElementById:()=>mk(),
  createElement:t=>(t==="span"?spanEl():mk()),
  addEventListener(){},removeEventListener(){},
  querySelector:sel=>{
    // như trên: trình duyệt thật luôn có hàm này
    const bar=(top,bottom)=>({getBoundingClientRect:()=>({left:0,right:1400,top,bottom,
      width:1400,height:bottom-top})});
    if(sel===".tape") return bar(48,96);
    if(sel===".actionbar") return bar(820,880);
    return null;
  },
  querySelectorAll:()=>[],activeElement:null};
`;
fs.writeFileSync("sim.mjs", stub+js+`
export {S,newGame,takeTurn,nextTurn,alive,netWorth,leverage,rating,owned,debtTotal,assets,limit,BOARD,CFG,CHANCE,CHEST,plain};
export function getS(){return S;}
let CAP="";
export function getCapture(){return CAP;}
export function tapModal(){ openModal=function(html,after){CAP=html; if(after) after();}; }
export {openManage,openRules,offerBuy,doBorrow,doMortgage,doSell,doSellHouse,buy,rentOf,canBuild,buildBlock,canSellHouse,bankrupt,humanRaise,demand,marginCall,headroom};
export {giaiThe,giaiTheSo,xacNhanGiaiThe};
export {taxBase,propTaxOf,TIERS};
export {SUKIEN,suKienDenHen,henSuKien,thuCaBan,choCaBan,bankRate};
export {tyGiaiChap,giaGiaiChap,nghiConLai};
export {aucTick,aucHan,aucSan,aucDen,auction,botBid,aucTruocLuot};
export {PAWN,pawnSvg,SHAPE_NAMES,rollDice};
export {botMoMan,kickBotMoMan};
export {land,moveTo,step,myMove,G,groupPos,houseCost};
export function setDiceMode(n){ DICE=n; S.dice=n; }
export function setNPlayers(n){ NPLAYERS=n; }
export function setBot(){S.players.forEach(p=>p.bot=true);}
`);
console.log("built");
