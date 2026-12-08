import * as M from "./sim.mjs";
const stats={games:0,rounds:[],winners:{},bust:0,loans:0,sells:0,fires:0,morts:0,defers:0,margin:0,maxRound:0,err:0};
for(let g=0;g<240;g++){
  M.newGame(); M.setBot();
  const S=M.getS();
  let guard=0;
  try{
    while(S.phase!=="over" && S.round<=45 && guard++<4000){
      await M.takeTurn();
      if(S.phase==="over") break;
      M.nextTurn();
    }
  }catch(e){ stats.err++; if(stats.err<3) console.log("ERR:",e.message,"\n",e.stack.split("\n")[1]); continue; }
  stats.games++; stats.rounds.push(S.round); stats.maxRound=Math.max(stats.maxRound,S.round);
  const a=M.alive();
  const w=a.length===1?a[0]:[...a].sort((x,y)=>M.netWorth(y)-M.netWorth(x))[0];
  stats.winners[w.name]=(stats.winners[w.name]||0)+1;
  stats.bust+=3-a.length;
  const txt=S.log.map(l=>l.html).join(" ");
  stats.loans+=(txt.match(/<strong>vay<\/strong>/g)||[]).length;
  stats.fires+=(txt.match(/bán gấp/g)||[]).length;
  stats.sells+=(txt.match(/ bán [A-ZĐ]/g)||[]).length;
  stats.morts+=(txt.match(/thế chấp<\/strong>/g)||[]).length;
  stats.defers+=(txt.match(/<strong>hoãn<\/strong>/g)||[]).length;
  stats.margin+=(txt.match(/MARGIN CALL/g)||[]).length;
}
const avg=a=>(a.reduce((s,x)=>s+x,0)/a.length);
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
console.log("games ok:",stats.games,"| errors:",stats.err);
console.log("rounds  avg",avg(stats.rounds).toFixed(1),"median",med(stats.rounds),"max",stats.maxRound);
console.log("đi hết 60 vòng (không ai thắng):",stats.rounds.filter(r=>r>40).length+stats.rounds.filter(r=>r===41).length);
console.log("phá sản/game:",(stats.bust/stats.games).toFixed(2),"(tối đa n-1)");
console.log("per game -> vay",(stats.loans/stats.games).toFixed(1),
  "| bán chủ động",(stats.sells/stats.games).toFixed(1),
  "| bán gấp",(stats.fires/stats.games).toFixed(1),
  "| thế chấp",(stats.morts/stats.games).toFixed(1),
  "| hoãn",(stats.defers/stats.games).toFixed(1),
  "| margin call",(stats.margin/stats.games).toFixed(2));
console.log("winners:",stats.winners);
