import { readFileSync, writeFileSync } from "fs";
const base = readFileSync("sim.mjs", "utf8");

const cash = (s, v) => s.replace(/startCash:\d+/, "startCash:" + v);

// "xây tự do" thật: bỏ điều kiện trong canBuild LẪN giới hạn 1 lần/lượt của bot
const BOT_FREE = [
  "function botBuild(p){",
  "  let guard=0;",
  "  while(guard++<12){",
  "    const opts=owned(p).filter(i=>canBuild(p,i)).sort((a,b)=>BOARD[b].r[1]-BOARD[a].r[1]);",
  "    if(!opts.length) break;",
  "    const i=opts[0], cost=houseCost(i);",
  "    if(p.cash-cost<120){",
  "      const short=cost-p.cash+120;",
  "      const d=debtTotal(p)+short, as=assets(p)+short;",
  "      if(short<=headroom(p) && as>0 && d/as<.55) doBorrow(p,short); else break;",
  "    }",
  "    p.cash-=cost; S.props[i].houses++;",
  "    say(who(p)+' xay o '+BOARD[i].n);",
  "  }",
  "}",
].join("\n");

function freeBuild(s) {
  s = s.replace("return S.buildAt===i;", "return true;");
  const a = s.indexOf("function botBuild(p){");
  if (a < 0) throw new Error("khong tim thay botBuild");
  const b = s.indexOf("\n}", s.indexOf("S.buildAt=-1;", a)) + 2;
  return s.slice(0, a) + BOT_FREE + s.slice(b);
}


// phương án giữa: vẫn phải dừng vào đúng ô, nhưng được xây tới trần trong một lần ghé
const BOT_CAP = [
  "function botBuild(p){",
  "  const i=S.buildAt; if(i<0) return;",
  "  let guard=0;",
  "  while(guard++<6 && canBuild(p,i)){",
  "    const cost=houseCost(i);",
  "    if(p.cash-cost<120){",
  "      const short=cost-p.cash+120;",
  "      const d=debtTotal(p)+short, as=assets(p)+short;",
  "      if(short<=headroom(p) && as>0 && d/as<.55) doBorrow(p,short); else break;",
  "    }",
  "    p.cash-=cost; S.props[i].houses++;",
  "    say(who(p)+' xay o '+BOARD[i].n);",
  "  }",
  "}",
].join("\n");
function buildToCap(s){
  const a=s.indexOf("function botBuild(p){");
  const b=s.indexOf("\n}", s.indexOf("S.buildAt=-1;", a))+2;
  return s.slice(0,a)+BOT_CAP+s.slice(b);
}

async function measure(tag, patch) {
  writeFileSync("sim_t.mjs", patch(base));
  const M = await import("./sim_t.mjs?v=" + Math.random());
  let houses = 0, owned = 0, bust = 0, maxRent = 0, loans = 0, marg = 0, fires = 0, n = 0;
  for (let g = 0; g < 140; g++) {
    M.newGame(); M.setDiceMode(2); M.setBot();
    const S = M.getS(); let guard = 0;
    while (S.phase !== "over" && S.round <= 45 && guard++ < 4000) {
      await M.takeTurn(); if (S.phase === "over") break; M.nextTurn();
    }
    n++;
    houses += S.props.reduce((a, p) => a + p.houses, 0);
    owned += S.props.filter(p => p.own !== null).length;
    bust += 3 - M.alive().length;
    const t = S.log.map(l => l.html).join("\n");
    loans += (t.match(/<strong>vay<\/strong>/g) || []).length;
    marg += (t.match(/MARGIN CALL/g) || []).length;
    fires += (t.match(/bán gấp/g) || []).length;
    const r = [...t.matchAll(/tiền thuê <strong>([\d.]+)\$/g)].map(m => +m[1].replace(/\./g, ""));
    if (r.length) maxRent = Math.max(maxRent, ...r);
  }
  console.log("  " + tag.padEnd(32) +
    (houses / n).toFixed(1).padStart(6) +
    (owned / n).toFixed(1).padStart(6) +
    String(maxRent).padStart(8) +
    (bust / n).toFixed(2).padStart(9) +
    (loans / n).toFixed(1).padStart(7) +
    (fires / n).toFixed(1).padStart(8) +
    (marg / n).toFixed(2).padStart(8));
}

console.log("  " + "".padEnd(32) + "   nhà" + "    ô" + "    thuê" + "  phá sản" + "    vay" + "  bángấp" + "  margin");
console.log("  " + "-".repeat(79));
await measure("400$ · phải dừng vào ô (NAY)", s => s);
await measure("800$ · phải dừng vào ô", s => cash(s, 800));
await measure("1200$ · phải dừng vào ô", s => cash(s, 1200));
await measure("400$ · dừng vào ô, xây tới trần", buildToCap);
await measure("800$ · dừng vào ô, xây tới trần", s => buildToCap(cash(s, 800)));
await measure("400$ · xây tự do", freeBuild);
await measure("800$ · xây tự do", s => freeBuild(cash(s, 800)));
