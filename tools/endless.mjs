import * as M from "./sim.mjs";
const LIM=1200;
let done=0, hung=0, lens=[];
for(let g=0;g<120;g++){
  M.newGame(); M.setDiceMode(2); M.setBot();
  const S=M.getS(); let guard=0;
  while(S.phase!=="over" && S.round<=LIM && guard++<60000){
    await M.takeTurn(); if(S.phase==="over") break; M.nextTurn();
  }
  if(S.phase==="over"){ done++; lens.push(S.round); } else hung++;
}
lens.sort((a,b)=>a-b);
console.log("120 ván, không giới hạn vòng (cắt cứng ở "+LIM+" vòng):");
console.log("  kết thúc được:",done,"| chạy quá "+LIM+" vòng vẫn chưa xong:",hung);
if(lens.length) console.log("  số vòng: ngắn nhất",lens[0],
  "| trung vị",lens[lens.length>>1],"| dài nhất",lens[lens.length-1]);
console.log("  (ván 40 vòng ≈ 120 lượt, bấm tay mỗi lượt)");
