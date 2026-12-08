import * as M from "./sim.mjs";
console.log("  n  ván  lỗi  vòng  ô có chủ  nhà  thuê max  phá sản  vay  hoãn  chủ-nợ-≥2");
console.log("  "+"-".repeat(84));
for(let n=2;n<=8;n++){
  let err=0,rounds=0,owned=0,houses=0,maxRent=0,bust=0,loans=0,defers=0,multi=0,g2=0;
  for(let g=0;g<70;g++){
    M.newGame(); M.setNPlayers(n); M.newGame(); M.setDiceMode(2); M.setBot();
    const S=M.getS(); let guard=0;
    if(S.players.length!==n){ err++; continue; }
    try{
      while(S.phase!=="over"&&S.round<=45&&guard++<6000){
        await M.takeTurn(); if(S.phase==="over")break; M.nextTurn();
      }
    }catch(e){ err++; if(err<2) console.log("    ERR n="+n+": "+e.message); continue; }
    g2++; rounds+=S.round;
    owned+=S.props.filter(x=>x.own!==null).length;
    houses+=S.props.reduce((a,x)=>a+x.houses,0);
    bust+=n-M.alive().length;
    const t=S.log.map(l=>l.html).join("\n");
    loans+=(t.match(/<strong>vay<\/strong>/g)||[]).length;
    defers+=(t.match(/<strong>hoãn<\/strong>/g)||[]).length;
    multi+=(t.match(/③/g)||[]).length;         // bậc 3: chủ nợ còn lại
    const r=[...t.matchAll(/tiền thuê <strong>([\d.]+)\$/g)].map(m=>+m[1].replace(/\./g,""));
    if(r.length) maxRent=Math.max(maxRent,...r);
    if(/NaN|undefined/.test(t)) err+=100;
  }
  console.log("  "+String(n).padEnd(3)+String(g2).padEnd(5)+String(err).padEnd(5)+
    (rounds/g2).toFixed(0).padEnd(6)+
    (owned/g2).toFixed(1).padEnd(11)+(houses/g2).toFixed(1).padEnd(5)+
    String(maxRent).padEnd(10)+(bust/g2).toFixed(2).padEnd(9)+
    (loans/g2).toFixed(1).padEnd(5)+(defers/g2).toFixed(2).padEnd(6)+
    (multi/g2).toFixed(2));
}
