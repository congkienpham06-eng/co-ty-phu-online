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
// Mở được ngoài lượt (chỉ xem) — yêu cầu của chủ dự án. Nhưng mọi nút đổi
// state phải khoá, vì server chỉ nhận lệnh đẩy của người đang đến lượt.
await T("Quản lý tài sản mở ngoài lượt thì chỉ xem", ()=>{
  const cur=S.cur; S.cur=1;                 // đang là lượt người khác
  M.openManage();
  S.cur=cur;
  const h=M.getCapture()||"";
  if(!/Ngoài lượt/.test(h)) throw new Error("không nói rõ là đang ngoài lượt");
  const btns=h.match(/<button class="mini[^>]*>/g)||[];
  if(!btns.length) throw new Error("không có nút nào để kiểm");
  const open=btns.filter(b=>!/disabled/.test(b));
  if(open.length) throw new Error(open.length+"/"+btns.length+
    " nút vẫn bấm được ngoài lượt: "+open[0]);
});
await T("tới lượt mình thì các nút mở lại", ()=>{
  S.cur=0;                      // thứ tự lượt ngẫu nhiên nên phải tự đặt về mình
  M.openManage();
  const h=M.getCapture()||"";
  if(/Ngoài lượt/.test(h)) throw new Error("tới lượt rồi mà vẫn báo ngoài lượt");
  const btns=h.match(/<button class="mini[^>]*>/g)||[];
  if(!btns.some(b=>!/disabled/.test(b))) throw new Error("không nút nào bấm được");
});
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
/* Ra đôi thì KHÔNG tự tung tiếp — giữ pha "roll" để người chơi tự bấm vào
   xúc xắc, kịp xây/bán ở ô vừa dừng. run.mjs chỉ chạy bot nên nhánh người
   thật này không có ai phủ.

   Ép Math.random để mỗi lần tung đều ra 5+5: đi 0 -> 10 (Thăm Tù) -> 20
   (Bãi Đỗ Xe), hai ô đều vô sự nên không bảng nào mở ra chờ bấm. */
await T("ra đôi thì dừng lại chờ người chơi bấm tung tiếp", async()=>{
  const real=Math.random;
  Math.random=()=>0.7;                  // 1+(0.7*6|0) = 5
  try{
    M.newGame();
    const G=M.getS();                   // LẤY SAU newGame: nó gán lại S
    G.cur=0; G.phase="roll"; G.players[0].bot=false; G.players[0].pos=0;

    await M.takeTurn();
    if(G.players[0].pos!==10) throw new Error("đi tới ô "+G.players[0].pos+", cần 10");
    if(G.phase!=="roll") throw new Error("pha '"+G.phase+"' — phải giữ 'roll' để tung tiếp");
    if(G.chain!==1) throw new Error("chain="+G.chain+", cần 1");

    await M.takeTurn();
    if(G.players[0].pos!==20) throw new Error("đi tới ô "+G.players[0].pos+", cần 20");
    if(G.phase!=="roll") throw new Error("lần 2: pha '"+G.phase+"'");
    if(G.chain!==2) throw new Error("chain="+G.chain+", cần 2");

    await M.takeTurn();                 // lần thứ 3 -> vào tù ngay, không được đi
    if(!G.players[0].inJail) throw new Error("ra đôi 3 lần mà không vào tù");
    if(G.players[0].pos!==10) throw new Error("vào tù mà đứng ở ô "+G.players[0].pos);
    if(G.chain!==0) throw new Error("vào tù rồi mà chain="+G.chain);
    if(G.phase!=="acted") throw new Error("hết lượt mà pha là '"+G.phase+"'");
  } finally { Math.random=real; }
}, true);

await T("không ra đôi thì hết lượt luôn, chain về 0", async()=>{
  const real=Math.random;
  let k=0;
  // 4 rồi 6: không phải đôi, mà tổng 10 nên từ ô 10 về ô 20 (Bãi Đỗ Xe, vô sự).
  // Đừng chọn tổng khác: rơi vào ô đất là bảng mua đất mở ra rồi đứng chờ bấm.
  Math.random=()=>(k++%2?0.9:0.55);
  try{
    M.newGame();
    const G=M.getS();
    G.cur=0; G.phase="roll"; G.players[0].bot=false; G.players[0].pos=10;
    G.chain=2;                          // đang giữa chuỗi tung tiếp
    await M.takeTurn();
    if(G.chain!==0) throw new Error("chain="+G.chain+", phải về 0");
    if(G.phase!=="acted") throw new Error("pha '"+G.phase+"', phải là 'acted'");
  } finally { Math.random=real; }
}, true);
/* Bộ thẻ: đủ 16 mỗi loại như bàn cờ thật, và CHẠY THỬ TỪNG THẺ MỘT.
   Thẻ hỏng (sai tên hàm, chia cho 0, quên await) chỉ lộ ra ngẫu nhiên khi
   đúng người bốc đúng lá, nên 240 ván mô phỏng có thể không chạm tới. */
// 16 lá chuẩn Monopoly mỗi bộ, cộng 3 lá riêng của game dính vào dư nợ /
// giá trị đất: 2 lá vào Cơ Hội, 1 lá vào Khí Vận.
await T("đủ 16 lá chuẩn mỗi bộ, cộng 3 lá riêng của game", ()=>{
  if(M.CHANCE.length!==21) throw new Error("Co Hoi co "+M.CHANCE.length+" the, can 21");
  if(M.CHEST.length!==22) throw new Error("Khi Van co "+M.CHEST.length+" the, can 22");
  for(const [ten,bo] of [["Co Hoi",M.CHANCE],["Khi Van",M.CHEST]]){
    const chung=bo.filter(c=>c.chung).length;
    if(chung!==2) throw new Error(ten+" co "+chung+" la CA BAN, can 2");
    if(bo.some(c=>c.chung&&!/CẢ BÀN/.test(c.m)))
      throw new Error(ten+": la CA BAN khong ghi ro tren mat the");
  }
  const rieng=[...M.CHANCE,...M.CHEST].filter(c=>!c.chung && /dư nợ|giá trị đất/.test(c.m)).length;
  // bộ chuẩn Monopoly không có lá nào chạm tới dư nợ / giá trị đất đang giữ —
  // đây là phần riêng làm nên chủ đề đòn bẩy của game
  if(rieng!==5) throw new Error("có "+rieng+" lá dính dư nợ / giá trị đất, cần 5");
  // Khí Vận gốc nghiêng hẳn về cho tiền; đã thêm lá phạt nên đừng để tụt lại
  const phat=M.CHEST.filter(c=>/mỗi ô đất|tiền mặt|chậm trả nợ/.test(c.m)).length;
  if(phat!==3) throw new Error("có "+phat+" lá phạt thêm trong Khí Vận, cần 3");
  // bộ chuẩn có ĐÚNG HAI lá "đến ga gần nhất" giống hệt nhau
  const ga=M.CHANCE.filter(c=>/ga gần nhất/.test(c.m)).length;
  if(ga!==2) throw new Error("có "+ga+" lá 'đến ga gần nhất', bộ chuẩn phải là 2");
  const all=[...M.CHANCE,...M.CHEST];   // 35 lá
  for(const c of all){
    if(!c.m||typeof c.m!=="string") throw new Error("thẻ thiếu nội dung");
    if(typeof c.f!=="function") throw new Error("thẻ '"+c.m+"' thiếu hành động");
  }
  // KHÔNG kiểm trùng nội dung: bàn cờ thật cố ý có thẻ giống nhau ở hai bộ
  // ("Đến ô Bắt Đầu", "Tự Do Ra Tù", "Vào Tù" đều có cả Cơ Hội lẫn Khí Vận),
  // và bộ Cơ Hội thật còn có HAI lá "đến bến xe gần nhất" y hệt nhau.
}, true);

/* Nội dung thẻ mang <strong> để in đậm trong NHẬT KÝ (nơi nhận HTML), nhưng
   cùng chuỗi đó còn chạy tới ba chỗ chỉ nhận chữ thuần: thanh thông báo, dòng
   chữ lúc đang cầm thẻ, và mặt lá thẻ 3D vẽ bằng canvas. Không lột thì người
   chơi đọc thấy nguyên cái "<strong>10 lần</strong>" — đã xảy ra thật. */
await T("lột thẻ HTML thì không còn dấu ngoặc nào lọt ra", ()=>{
  const all=[...M.CHANCE,...M.CHEST];
  for(const c of all){
    const t=M.plain(c.m);
    if(/[<>]/.test(t)) throw new Error("còn thẻ HTML: "+t);
    if(/&[a-z]+;/.test(t)) throw new Error("còn thực thể chưa đổi: "+t);
    if(!t.trim()) throw new Error("lột xong thành rỗng: "+c.m);
  }
  // và phải có thẻ thật sự dùng in đậm, không thì phép kiểm trên vô nghĩa
  const dam=all.filter(c=>/<strong>/.test(c.m)).length;
  if(dam<3) throw new Error("chỉ "+dam+" thẻ dùng in đậm, phép kiểm này thành vô dụng");
}, true);

await T("chạy thử từng thẻ một, không thẻ nào nổ", async()=>{
  const decks=[["Cơ Hội",M.CHANCE],["Khí Vận",M.CHEST]];
  for(const [tenBo,deck] of decks){
    for(let k=0;k<deck.length;k++){
      M.newGame(); M.setBot();          // bot: bảng mua đất tự quyết, không chờ bấm
      const G=M.getS();                 // LẤY SAU newGame
      const p=G.players[0];
      p.cash=1500;                      // đủ tiền để không rơi vào nhánh phá sản
      [1,3,6,8,11,13].forEach(i=>{ G.props[i].own=0; });
      G.props[6].houses=2; G.props[8].houses=5;
      const tien=p.cash, o=p.pos;
      try{ await deck[k].f(p); }
      catch(e){ throw new Error(tenBo+" #"+(k+1)+" ('"+deck[k].m.slice(0,40)+"') nổ: "+e.message); }
      if(!isFinite(p.cash)) throw new Error(tenBo+" #"+(k+1)+" làm tiền mặt thành "+p.cash);
      if(!(p.pos>=0&&p.pos<40)) throw new Error(tenBo+" #"+(k+1)+" đẩy quân ra ô "+p.pos);
      void tien; void o;
    }
  }
}, true);

/* Đi ngang Xuất Phát thì phải chốt sổ (lương, thuế tài sản, lãi + gốc).
   "Tiến 3 ô" từ ô 38 là vòng qua ô 0. Đừng đo bằng TIỀN MẶT: quân dừng ở ô
   nào thì có thể bị bot mua đất / trả thuê ngay, tiền ròng giảm dù đã nhận
   lương. goCount là dấu hiệu trực tiếp. */
await T("đi ngang Xuất Phát thì chốt sổ, không ngang thì không", async()=>{
  const toTN=M.CHANCE.find(c=>c.m.indexOf(">Thái Nguyên<")>=0);
  if(!toTN) throw new Error("không tìm thấy thẻ đi tới Thái Nguyên");
  if(M.BOARD[11].n!=="Thái Nguyên") throw new Error("ô 11 không phải Thái Nguyên");
  // từ ô 36 về ô 11 là đi vòng qua Xuất Phát
  M.newGame(); M.setBot();
  let G=M.getS(), p=G.players[0];
  p.cash=1500; p.pos=36;
  let g0=p.goCount;
  await toTN.f(p);
  if(p.pos!==11) throw new Error("dừng ở ô "+p.pos+", cần ô 11");
  if(p.goCount!==g0+1) throw new Error("đi vòng qua Xuất Phát mà không chốt sổ");

  // từ ô 7 lên ô 11 thì không ngang qua
  M.newGame(); M.setBot();
  G=M.getS(); p=G.players[0];
  p.cash=1500; p.pos=7;
  g0=p.goCount;
  await toTN.f(p);
  if(p.goCount!==g0) throw new Error("không đi ngang mà vẫn chốt sổ");
}, true);

/* Lỗi gặp khi chơi online thật: một người phá sản là cả ván đứng im.
   Người đã chết không bấm được "Kết thúc lượt" (myMove() chặn), người khác thì
   chưa tới lượt nên cũng không bấm hộ. run.mjs không bắt được vì nó cho TOÀN
   BỘ là bot, mà bot luôn đi nhánh tự sang lượt.

   Cho cả ba đều là người thật: nextTurn() chỉ hẹn giờ cho bot, nên không có
   lượt bot nào chạy lén sau khi test này xong. */
await T("người thật phá sản thì ván vẫn chạy tiếp, không đứng im", async()=>{
  const real=Math.random;
  Math.random=()=>0.7;                    // mọi lần tung đều ra 5+5
  try{
    M.newGame();
    const G=M.getS();                     // LẤY SAU newGame
    G.players.forEach(q=>{ q.bot=false; });
    const p=G.players[0];
    G.cur=0; G.phase="roll"; G.busy=false;
    p.pos=1; p.cash=0;                    // trắng tay, 1 + 10 = ô 11
    G.props[11].own=1; G.props[11].houses=5;   // biệt thự của người khác, thuê rất nặng

    await M.takeTurn();

    if(!p.dead) throw new Error("trắng tay mà không phá sản");
    if(G.busy) throw new Error("còn kẹt ở trạng thái đang xử lý");
    if(G.cur===0) throw new Error("vẫn đứng ở lượt người đã phá sản — ván đứng im");
    if(G.phase!=="roll")
      throw new Error("pha '"+G.phase+"', người kế không tung được");
    if(G.players[G.cur].dead) throw new Error("sang lượt một người cũng đã chết");
  } finally { Math.random=real; }
}, true);
/* Lỗi gặp khi chơi thật: đang mở bảng "Đất trống" mà bấm ra ngoài thì bảng
   biến mất và không bấm được gì nữa; F5 thì người đó vẫn ở chỗ cũ và tung
   được thêm lần nữa.

   Nguyên nhân: bảng mua đất mở kiểu "aside", nền trong suốt và
   pointer-events:none để còn xoay được bàn cờ phía sau — nên bấm ra ngoài
   xuyên thẳng xuống các nút bên dưới. Bấm trúng "Quản lý tài sản" là
   openModal() ghi đè innerHTML, xoá sạch nút của bảng mua đất, và lời hứa mà
   offerBuy() đang chờ không ai giải được nữa -> S.busy kẹt true vĩnh viễn.
   Vì lượt chưa xong nên chưa đẩy state, F5 quay về trước lượt. */
await T("đang tính lượt thì không mở được bảng khác đè lên", ()=>{
  M.newGame();
  const G=M.getS();
  G.busy=false;
  M.openRules();                       // mở một bảng để có mốc so sánh
  const moc=M.getCapture()||"";
  if(!/Bản tín dụng|Luật/.test(moc)) throw new Error("không mở được bảng luật làm mốc");

  G.busy=true;                         // đang tính lượt, có thể đang chờ quyết định
  M.openManage();
  if((M.getCapture()||"")!==moc)
    throw new Error("Quản lý tài sản vẫn đè được lên bảng đang chờ quyết định");
  M.openRules();
  if((M.getCapture()||"")!==moc)
    throw new Error("Luật chơi vẫn đè được lên bảng đang chờ quyết định");

  G.busy=false;                        // hết lượt thì phải mở lại được
  M.openManage();
  if(!/Quản lý tài sản/.test(M.getCapture()||""))
    throw new Error("hết lượt rồi mà vẫn không mở được Quản lý tài sản");
}, true);
/* Đấu giá đất thế chấp. run.mjs KHÔNG phủ được: bot không bao giờ thế chấp
   (0,0 lần/ván, xem TIEN-TRINH), nên 240 ván không chạy qua một dòng nào. */
await T("đếm hạn đấu giá theo vòng 'mọi người qua Xuất Phát'", ()=>{
  M.newGame();
  const G=M.getS(), p=G.players[0];
  G.props[1].own=0;
  M.doMortgage(p,1);
  if(!G.props[1].mortg) throw new Error("không thế chấp được");
  if(M.aucHan(1)!==2) throw new Error("đất trống phải là 2 vòng, đang là "+M.aucHan(1));
  if(M.aucDen(1)) throw new Error("vừa thế chấp đã tới hạn");

  // chỉ MỘT người qua Xuất Phát thì chưa tính là một vòng
  G.players[0].goCount++; M.aucTick();
  if(G.props[1].aucN!==0) throw new Error("một người qua đã tính thành vòng");

  // cả ba cùng qua mới tính
  G.players.forEach(q=>{ q.goCount++; }); M.aucTick();
  if(G.props[1].aucN!==1) throw new Error("aucN="+G.props[1].aucN+", cần 1");
  if(M.aucDen(1)) throw new Error("mới 1 vòng đã tới hạn");

  G.players.forEach(q=>{ q.goCount++; }); M.aucTick();
  if(G.props[1].aucN!==2) throw new Error("aucN="+G.props[1].aucN+", cần 2");
  if(!M.aucDen(1)) throw new Error("đủ 2 vòng mà chưa tới hạn");
}, true);

await T("giá sàn theo vị trí đất và số căn nhà", ()=>{
  M.newGame();
  const G=M.getS();
  // ô đắt hơn thì sàn cao hơn
  if(!(M.aucSan(39)>M.aucSan(1)))
    throw new Error("TP.HCM sàn "+M.aucSan(39)+" không cao hơn Hà Giang "+M.aucSan(1));
  // có nhà thì sàn cao hơn, và hạn dài hơn
  const san0=M.aucSan(6), han0=M.aucHan(6);
  G.props[6].houses=2;
  if(!(M.aucSan(6)>san0)) throw new Error("thêm nhà mà sàn không tăng");
  if(M.aucHan(6)!==han0+2) throw new Error("2 căn phải thêm 2 vòng hạn");
}, true);

await T("đấu giá TĂNG DẦN: người thắng trả nhỉnh hơn trần của người bỏ cuộc", async()=>{
  M.newGame();
  const G=M.getS(), chu=G.players[0];
  G.players[1].bot=true; G.players[2].bot=true;
  G.players[1].cash=3000;          // trần cao
  G.players[2].cash=400;           // trần thấp hơn
  G.props[6].own=0;
  M.doMortgage(chu,6);
  G.props[6].aucN=M.aucHan(6);

  const san=M.aucSan(6), tienB=G.players[1].cash;
  const ban=await M.auction(6);
  if(!ban) throw new Error("có bot dư tiền mà không ai mua");
  if(G.props[6].own!==1) throw new Error("người trần cao hơn phải thắng, chủ mới = "+G.props[6].own);
  const traRa=tienB-G.players[1].cash;
  if(traRa<san) throw new Error("trả "+traRa+" dưới giá sàn "+san);
  // Đây là chỗ phân biệt tăng dần với "mỗi người ra một giá rồi chốt": phải bị
  // đẩy lên TRÊN sàn vì có người kia đấu lại, chứ không mua đúng giá sàn.
  if(traRa<=san)
    throw new Error("thắng ngay ở giá sàn ("+traRa+") — phiên không hề tăng dần");
  if(G.props[6].mortg) throw new Error("mua xong vẫn còn thế chấp");
}, true);

await T("đấu giá ÉP: ngân hàng thu trọn, chủ cũ không nhận đồng nào", async()=>{
  M.newGame();
  const G=M.getS(), chu=G.players[0];
  G.players[1].bot=true; G.players[2].bot=true;
  G.players[1].cash=3000; G.players[2].cash=800;
  G.props[6].own=0;
  M.doMortgage(chu,6);
  G.props[6].aucN=M.aucHan(6);     // quá hạn, KHÔNG đặt aucTu -> bị ép

  const truoc=chu.cash;
  if(!await M.auction(6)) throw new Error("không bán được");
  if(chu.cash!==truoc)
    throw new Error("chủ cũ nhận "+(chu.cash-truoc)+"$ — đấu giá ép thì phải mất trắng");
}, true);

/* Đất đang thế chấp thì giao diện chỉ còn nút Giải chấp — không cho tự đưa ra
   đấu giá. Nếu lọt vào trạng thái đó bằng đường nào khác thì ngân hàng vẫn
   phải thu phần giải chấp TRƯỚC, không thì chủ vừa cầm 50% lúc thế chấp vừa bỏ
   túi trọn giá bán: tiền sinh ra từ hư không. */
await T("đất thế chấp: ngân hàng thu phần của mình trước, chủ chỉ nhận phần dư", async()=>{
  M.newGame();
  const G=M.getS(), chu=G.players[0];
  G.players[1].bot=true; G.players[2].bot=true;
  G.players[1].cash=3000; G.players[2].cash=800;
  G.props[6].own=0;
  M.doMortgage(chu,6);
  G.props[6].aucN=M.aucHan(6);
  G.props[6].aucTu=true;

  const truoc=chu.cash, tienB=G.players[1].cash;
  if(!await M.auction(6)) throw new Error("không bán được");
  const traRa=tienB-G.players[1].cash;
  const giaiChap=Math.round(M.BOARD[6].p*M.CFG.redeem);
  const nhan=chu.cash-truoc;
  if(nhan!==Math.max(0,traRa-giaiChap))
    throw new Error("chủ nhận "+nhan+"$, người mua trả "+traRa+"$, giải chấp "+giaiChap+
      "$ — phải nhận "+Math.max(0,traRa-giaiChap)+"$");
  if(G.props[6].aucTu) throw new Error("bán xong mà cờ tự nguyện còn bật");
}, true);

await T("đất đang thế chấp chỉ còn nút Giải chấp", ()=>{
  M.newGame();
  const G=M.getS(), p=G.players[0];
  G.props[6].own=0;
  M.doMortgage(p,6);
  p.cash=3000;                       // đủ tiền, để nút Giải chấp chắc chắn hiện
  M.openManage();
  const h=M.getCapture()||"";
  if(h.indexOf('data-rd="6"')<0) throw new Error("mất nút Giải chấp");
  if(h.indexOf('data-auc="6"')>=0) throw new Error("đất đang thế chấp mà vẫn cho đấu giá");
  if(h.indexOf('data-s="6"')>=0) throw new Error("đất đang thế chấp mà vẫn cho bán (thu 0$)");
  if(h.indexOf('data-m="6"')>=0) throw new Error("đã thế chấp rồi mà vẫn cho thế chấp tiếp");
}, true);

await T("không ai ra giá thì giữ nguyên, chờ thêm một hạn nữa", async()=>{
  M.newGame();
  const G=M.getS(), chu=G.players[0];
  G.players.forEach(q=>{ if(q.id) { q.bot=true; q.cash=0; } });   // bot trắng tay
  G.props[39].own=0;
  M.doMortgage(chu,39);
  G.props[39].aucN=M.aucHan(39);
  const ban=await M.auction(39);
  if(ban) throw new Error("bot trắng tay mà vẫn mua được");
  if(G.props[39].own!==0) throw new Error("không ai mua mà đất vẫn đổi chủ");
  if(!G.props[39].mortg) throw new Error("mất thế chấp dù không bán được");
  if(G.props[39].aucN!==0) throw new Error("không đặt lại bộ đếm chờ hạn mới");
  if(M.aucDen(39)) throw new Error("vẫn còn tới hạn, sẽ đấu lại ngay lập tức");
}, true);
/* Đấu giá là lựa chọn NGANG HÀNG với Bán và Thế chấp — không phải thế chấp
   xong mới đấu được. Giá sàn đất sạch lấy bằng giá bán chủ động (70%) để đấu
   giá luôn không tệ hơn bán, còn cửa ăn thêm nếu có người tranh. */
await T("đấu giá được đất SẠCH, sàn bằng giá bán chủ động", async()=>{
  M.newGame();
  const G=M.getS(), chu=G.players[0];
  G.players[1].bot=true; G.players[2].bot=true;
  G.players[1].cash=3000; G.players[2].cash=0;
  G.props[6].own=0;                       // đất sạch, KHÔNG thế chấp

  const sanSach=M.aucSan(6);
  const banNH=Math.round(M.BOARD[6].p*M.CFG.sellVol);
  if(sanSach!==banNH)
    throw new Error("sàn đất sạch "+sanSach+" khác giá bán cho ngân hàng "+banNH);

  // thế chấp vào thì sàn phải TỤT xuống mức giải chấp
  G.props[6].mortg=true;
  const sanTC=M.aucSan(6);
  if(!(sanTC<sanSach)) throw new Error("đất thế chấp mà sàn không thấp hơn đất sạch");
  G.props[6].mortg=false;

  // chủ tự đưa ra: mở phiên ngay, khỏi đếm vòng nào
  if(M.aucDen(6)) throw new Error("chưa bấm gì đã tới lúc mở phiên");
  G.props[6].aucTu=true;
  if(!M.aucDen(6)) throw new Error("chủ tự đưa ra mà vẫn phải chờ đếm vòng");

  const truoc=chu.cash, tienB=G.players[1].cash;
  if(!await M.auction(6)) throw new Error("bot dư tiền mà không mua");
  if(G.props[6].own!==1) throw new Error("đất không đổi chủ");
  const traRa=tienB-G.players[1].cash;
  if(traRa<sanSach) throw new Error("bán dưới sàn: "+traRa+" < "+sanSach);
  if(chu.cash-truoc!==traRa)
    throw new Error("chủ nhận "+(chu.cash-truoc)+" mà người mua trả "+traRa);
  if(G.props[6].mortg) throw new Error("đất sạch mà sau đấu giá lại thành thế chấp");
}, true);
/* Bấm "Đấu giá" xong, tới lượt bấm xúc xắc thì phải vào THẲNG phiên đấu giá.
   Trước đây nó hỏi lại "giải chấp hay thả cho đấu giá" — vừa thừa (đã quyết
   rồi) vừa vô nghĩa với đất sạch (nợ đâu mà giải chấp).

   Nếu bảng hỏi đó bật lên thì không ai bấm và hàm đứng chờ mãi, nên đo bằng
   cách chạy đua với đồng hồ: treo = sai. */
await T("tự đưa ra đấu giá thì vào thẳng phiên, không hỏi lại giải chấp", async()=>{
  M.newGame();
  const G=M.getS(), p=G.players[0];
  G.players[1].bot=true; G.players[2].bot=true;
  G.players[1].cash=3000; G.players[2].cash=0;
  p.cash=2000;                            // dư tiền: nếu có hỏi thì chắc chắn hỏi
  G.props[6].own=0; G.props[6].aucTu=true;

  const xong=await Promise.race([
    M.aucTruocLuot(p).then(()=>"xong"),
    new Promise(r=>setTimeout(()=>r("treo"),1500))
  ]);
  if(xong==="treo")
    throw new Error("mở bảng hỏi rồi đứng chờ — đã bấm đấu giá còn hỏi lại làm gì");
  if(G.props[6].own!==1) throw new Error("phiên không chạy, đất vẫn của chủ cũ");
}, true);

await T("đất thế chấp quá hạn thì VẪN hỏi giải chấp trước", async()=>{
  M.newGame();
  const G=M.getS(), p=G.players[0];
  G.players[1].bot=true; G.players[2].bot=true;
  G.props[6].own=0;
  M.doMortgage(p,6);
  G.props[6].aucN=M.aucHan(6);            // quá hạn, KHÔNG phải tự nguyện
  p.cash=2000;                            // đủ tiền giải chấp -> phải được hỏi

  const xong=await Promise.race([
    M.aucTruocLuot(p).then(()=>"xong"),
    new Promise(r=>setTimeout(()=>r("treo"),1200))
  ]);
  if(xong!=="treo")
    throw new Error("bị ép mà không hỏi giải chấp — mất quyền cứu đất");
  if(!/Thế chấp quá hạn/.test(M.getCapture()||""))
    throw new Error("bảng hiện ra không phải bảng hỏi giải chấp");
}, true);
/* Nút Đấu giá phải đứng cùng hàng với Bán / Thế chấp cho MỌI ô mình giữ,
   không phải chỉ đất đã thế chấp. */
await T("bảng quản lý có nút Đấu giá cho đất thường", ()=>{
  M.newGame();
  const G=M.getS();
  [1,3,6].forEach(i=>{ G.props[i].own=0; });
  M.openManage();
  const h=M.getCapture()||"";
  for(const i of [1,3,6])
    if(h.indexOf('data-auc="'+i+'"')<0)
      throw new Error("ô "+i+" (đất thường, chưa thế chấp) thiếu nút Đấu giá");
  if(!/Đấu giá từ/.test(h)) throw new Error("nút không ghi giá khởi điểm");
}, true);

/* Phiên đang chạy thì mọi bảng khác phải khoá — không thì mở bảng đè lên là
   treo lời hứa của phiên, đúng lớp lỗi "bấm ra ngoài rồi đứng hình". */
await T("đang có phiên đấu giá thì không mở được bảng khác", ()=>{
  M.newGame();
  const G=M.getS();
  M.openRules();
  const moc=M.getCapture()||"";
  G.auc={i:6,san:55,best:0,ai:null,turn:1,bo:[],chu:0,tu:true};
  M.openManage();
  if((M.getCapture()||"")!==moc) throw new Error("Quản lý tài sản đè được lên phiên đấu giá");
  M.openRules();
  if((M.getCapture()||"")!==moc) throw new Error("Luật chơi đè được lên phiên đấu giá");
  G.auc=null;
}, true);
/* Thứ tự lượt bốc ngẫu nhiên lúc bắt đầu ván, KHÔNG theo ai vào phòng trước.
   Nhưng mảng players phải giữ nguyên thứ tự ghế: myId lấy theo chỉ số ghế và
   server chỉ nhận lệnh đẩy của người giữ ghế snap.cur. */
await T("thứ tự lượt bốc ngẫu nhiên, nhưng chỗ ngồi giữ nguyên", ()=>{
  const dau=new Set();
  for(let v=0; v<40; v++){
    M.setNPlayers(4); M.newGame();
    const G=M.getS();
    if(!G.order) throw new Error("ván không có bảng thứ tự");
    if(G.order.length!==G.players.length)
      throw new Error("bảng thứ tự có "+G.order.length+" chỗ, ván có "+G.players.length+" người");
    const sap=[...G.order].sort((a,b)=>a-b).join();
    if(sap!==G.players.map((_,i)=>i).join())
      throw new Error("bảng thứ tự không phải hoán vị đủ mọi người: "+G.order.join());
    if(G.cur!==G.order[0]) throw new Error("người đi đầu không khớp bảng thứ tự");
    // chỗ ngồi phải y nguyên: players[k] vẫn là ghế k
    if(G.players.map(p=>p.id).join()!=="0,1,2,3")
      throw new Error("mảng players bị xáo — myId và luật đẩy của server sẽ sai");
    dau.add(G.order[0]);
  }
  if(dau.size<2)
    throw new Error("40 ván mà người đi đầu luôn là "+[...dau][0]+" — không hề ngẫu nhiên");
}, true);

await T("lượt đi theo bảng thứ tự, hết một vòng thì sang vòng mới", ()=>{
  M.setNPlayers(4); M.newGame(); M.setBot();
  const G=M.getS();
  const thuTu=[...G.order];
  for(let k=1;k<thuTu.length;k++){
    const vongTruoc=G.round;
    M.nextTurn();
    if(G.cur!==thuTu[k])
      throw new Error("bước "+k+" tới "+G.cur+", bảng thứ tự ghi "+thuTu[k]);
    if(G.round!==vongTruoc) throw new Error("chưa hết vòng mà đã tăng số vòng");
  }
  const vongTruoc=G.round;
  M.nextTurn();                       // quay lại đầu bảng = sang vòng mới
  if(G.cur!==thuTu[0]) throw new Error("hết bảng mà không quay về đầu");
  if(G.round!==vongTruoc+1) throw new Error("hết một vòng mà số vòng không tăng");
}, true);
/* Hình chọn quân ở sảnh chờ phải sinh từ CHÍNH bảng đường biên dựng khối 3D.
   Trước đây sảnh dùng ký tự ▮▲●■ chẳng liên quan gì tới quân thật trên bàn. */
await T("hình chọn quân sinh từ cùng bảng dáng với khối 3D", ()=>{
  if(M.PAWN.length!==8) throw new Error("bảng dáng có "+M.PAWN.length+" quân, cần 8");
  if(M.SHAPE_NAMES.length!==8) throw new Error("thiếu tên quân");
  const hinh=new Set();
  M.PAWN.forEach((d,i)=>{
    if(!d.p||d.p.length<5) throw new Error("quân "+i+" ("+d.ten+") thiếu đường biên");
    if(d.ten!==M.SHAPE_NAMES[i]) throw new Error("tên quân "+i+" lệch với bảng dáng");
    const sv=M.pawnSvg(i,"#123456");
    if(sv.indexOf("<svg")<0) throw new Error("quân "+i+" không ra SVG");
    if(sv.indexOf("#123456")<0) throw new Error("quân "+i+" không nhận màu truyền vào");
    // bóng phải lấy đúng bán kính lớn nhất của đường biên
    const max=Math.max(...d.p.map(x=>x[0]));
    if(sv.indexOf(max.toFixed(3))<0 && sv.indexOf((-max).toFixed(3))<0)
      throw new Error("bóng quân "+i+" không dùng đường biên thật (thiếu bán kính "+max+")");
    hinh.add(sv);
  });
  if(hinh.size!==8) throw new Error("chỉ "+hinh.size+" bóng khác nhau — có quân bị trùng hình");
}, true);
/* Chọn số vòng rồi chốt ván, khỏi ai phải ngồi đếm.
   Cho tất cả là NGƯỜI THẬT để nextTurn() không hẹn giờ lượt bot chạy lén. */
await T("hết số vòng đã hẹn thì tự chốt ván", ()=>{
  M.newGame();
  const G=M.getS();
  G.players.forEach(q=>{ q.bot=false; });
  G.limit=3;
  let guard=0;
  while(G.phase!=="over" && guard++<300) M.nextTurn();
  if(G.phase!=="over") throw new Error("đi hết "+guard+" lượt mà ván không dừng");
  if(G.round!==G.limit+1)
    throw new Error("dừng ở vòng "+G.round+", hẹn "+G.limit+" vòng nên phải dừng ở "+(G.limit+1));
  const h=M.getCapture()||"";
  if(!/thắng/.test(h)) throw new Error("chốt ván mà không công bố người thắng");
}, true);

await T("không đặt giới hạn thì ván chạy tiếp", ()=>{
  M.newGame();
  const G=M.getS();
  G.players.forEach(q=>{ q.bot=false; });
  G.limit=0;
  for(let k=0;k<60;k++) M.nextTurn();
  if(G.phase==="over") throw new Error("không hẹn vòng nào mà ván vẫn tự dừng");
  if(G.round<2) throw new Error("đi 60 lượt mà số vòng không tăng");
}, true);
/* Ra tù: 6 đôi như cũ, CỘNG thêm "1 với 6" (2 tổ hợp nữa) = 8/36.
   Nhưng 1-với-6 KHÔNG cho tung tiếp — cho tung tiếp thì chuỗi tăng 1/3 và kéo
   theo cả luật "ra đôi 3 lần liên tiếp thì vào tù". Hai cờ phải tách nhau. */
await T("2 cục: ra 1 với 6 thì ra tù được, nhưng không được tung tiếp", ()=>{
  M.newGame();
  const G=M.getS();
  G.dice=2;
  const thu=(a,b)=>{
    const real=Math.random; let k=0;
    const x=v=>(v-1)/6+0.01;              // 1+(x*6|0) === v
    Math.random=()=>(k++===0?x(a):x(b));
    try{ return M.rollDice(); } finally{ Math.random=real; }
  };
  const mot6=thu(1,6);
  if(mot6.d.join()!=="1,6") throw new Error("ép xúc xắc không ra 1,6 mà ra "+mot6.d.join());
  if(!mot6.raTu) throw new Error("ra 1 với 6 mà không được ra tù");
  if(mot6.again) throw new Error("ra 1 với 6 mà lại được tung tiếp");

  const sau1=thu(6,1);
  if(!sau1.raTu) throw new Error("ra 6 với 1 (đảo thứ tự) mà không được ra tù");

  const doi=thu(3,3);
  if(!doi.raTu||!doi.again) throw new Error("ra đôi phải vừa ra tù vừa tung tiếp được");

  const thuong=thu(2,5);
  if(thuong.raTu) throw new Error("2+5 cũng tổng 7 mà lại ra tù được");
  if(thuong.again) throw new Error("2+5 mà được tung tiếp");
}, true);

/* Bảng Luật chơi hay tụt lại sau khi sửa luật. Ép nó phải nhắc các luật mới. */
await T("bảng Luật chơi có nhắc đủ các luật mới", ()=>{
  M.openRules();
  const h=M.getCapture()||"";
  const phai=[
    ["đấu giá đất", /Đấu giá đất/],
    ["phiên tăng dần", /tăng dần/],
    ["tiền đấu giá về đâu", /ngân hàng thu trọn/],
    ["thế chấp quá hạn", /quá hạn/],
    ["thứ tự lượt ngẫu nhiên", /ngẫu nhiên/],
    ["số vòng chọn được", /Số vòng chọn được/],
    ["tự bấm để tung tiếp", /tự bấm lại vào xúc xắc/],
    ["ra tù bằng 1 với 6", /1 với 6/],
  ];
  for(const [ten,re] of phai)
    if(!re.test(h)) throw new Error("Luật chơi chưa nhắc: "+ten);
}, true);
/* Thế chấp phải THỰC SỰ đẻ ra tiền mặt khi đang bị ép trả nợ.
   CFG.mortgage và CFG.limitRatio đều là 50%: thế chấp thu 50% giá đất nhưng hạn
   mức cũng tụt đúng 50% giá đất. Nếu marginCall() chạy ngay giữa phiên huy động
   vốn thì người đã vay chạm trần — tức đúng người đang phải thế chấp — bị siết
   lại đúng bằng số vừa thu, tiền mặt không nhúc nhích, và cứ thế bán sạch gia
   sản rồi phá sản vì một món nợ nhỏ. Đã từng như vậy. */
await T("thế chấp giữa phiên huy động vốn thì tiền mặt phải tăng thật", async()=>{
  const S2=M.getS();
  S2.props.forEach(x=>{x.own=null;x.houses=0;x.mortg=false;x.frozen=0;});
  const nhom={}; M.BOARD.forEach((c,i)=>{ if(c.t==="p") (nhom[c.g]=nhom[c.g]||[]).push(i); });
  const b=S2.players[1];
  b.dead=false; b.cash=0; b.bank=0; b.debts=[];
  // giữ ĐỦ mọi bộ màu -> botRaise không còn "đất lẻ" để bán, buộc phải thế chấp
  Object.keys(nhom).forEach(k=>nhom[k].forEach(i=>{S2.props[i].own=b.id;}));
  M.doBorrow(b, M.headroom(b));          // vay chạm trần: headroom về 0
  b.cash=0;                              // rồi tiêu hết, trắng tay nhưng còn đất
  if(M.headroom(b)!==0) throw new Error("chưa chạm trần hạn mức, cảnh dựng sai");
  const no=200, taiSan=M.assets(b);
  if(taiSan<M.debtTotal(b)+no) throw new Error("cảnh dựng sai: demand() sẽ cho phá sản ngay");
  const moc=S2.log.length;
  const kq=await M.demand(b,no,{reason:"thuê"});
  if(kq!=="paid") throw new Error("còn "+Math.round(taiSan)+"$ tài sản mà trả "+no+"$ không nổi -> "+kq);
  if(!S2.props.some(x=>x.own===b.id)) throw new Error("bán sạch cả gia sản chỉ để trả "+no+"$");
  const siet=S2.log.slice(moc).filter(l=>/MARGIN CALL/.test(l.html)).length;
  if(siet>1) throw new Error("margin call chạy "+siet+" lần — phải hoãn tới sau khi trả xong nợ");
}, true);

/* Thứ tự lượt bốc ngẫu nhiên nên người mở màn có thể là bot. Chỗ duy nhất tự
   gọi takeTurn() cho bot là cuối nextTurn(), mà ván vừa dựng thì chưa ai gọi
   nextTurn() lần nào -> bàn cờ đứng im, và renderBar() cũng không bật xúc xắc
   cho người thật bấm thay (nó đòi S.cur===myId). Với 3 người là 2/3 số ván
   treo ngay từ nước đầu. Đã từng như vậy. */
await T("bot mở màn thì có người đá nhịp đầu, bàn cờ không đứng im", async()=>{
  M.newGame();
  const S2=M.getS();
  const bot=S2.players.findIndex(x=>x.bot);
  S2.cur=bot; S2.oi=S2.order.indexOf(bot); S2.phase="roll"; S2.busy=false; S2.rollNo=0;
  if(!M.botMoMan()) throw new Error("bot mở màn mà không máy nào nhận đá nhịp");
  // kickBotMoMan() tự tắt khi không có window (harness tự lái lượt), nên mượn
  // tạm một window rỗng để đi đúng đường của trình duyệt thật.
  const w=globalThis.window; globalThis.window={};
  try{
    if(!M.kickBotMoMan()) throw new Error("đã đúng cảnh mà vẫn không đá");
    await new Promise(r=>setTimeout(r,900));     // nhịp đá là 520ms
  } finally { if(w===undefined) delete globalThis.window; else globalThis.window=w; }
  if(S2.rollNo===0) throw new Error("đá rồi mà bot vẫn không tung xúc xắc");

  // Mặt còn lại: người thật mở màn thì KHÔNG được tự đi hộ.
  M.newGame();
  const S3=M.getS();
  S3.cur=0; S3.oi=S3.order.indexOf(0); S3.phase="roll"; S3.busy=false;
  if(M.botMoMan()) throw new Error("lượt của người thật mà máy lại tự đi hộ");
}, true);

/* Nút KHÔNG ĐƯỢC biến mất chỉ vì lúc này chưa bấm được — phải mờ kèm lý do.
   Nút vắng mặt thì người chơi không phân biệt được "không được phép" với
   "game quên làm", và hai cảnh dưới đây đều gặp thật:
     · vừa thế chấp để trả nợ xong -> hết tiền -> nút Giải chấp BIẾN MẤT, mà
       dòng mô tả vẫn hứa "chỉ giải chấp được";
     · đất có nhà -> không có nút Thế chấp lẫn Bán, không một chữ giải thích,
       trong khi ô bên cạnh chưa xây thì lại có. */
await T("nút chưa bấm được thì mờ kèm lý do, không biến mất", ()=>{
  M.newGame();
  const G=M.getS(), q=G.players[0];
  G.props[6].own=0;                       // ô sẽ thế chấp
  G.props[8].own=0; G.props[8].houses=2;  // ô có công trình
  M.doMortgage(q,6);
  q.cash=0;                               // trắng tay: chưa giải chấp nổi
  M.openManage();
  const h=M.getCapture()||"";
  const nut=k=>{
    const m=h.match(new RegExp('<button[^>]*data-'+k+'[^>]*>','i'));
    return m?m[0]:null;
  };

  // ô đã thế chấp, không đủ tiền: nút vẫn phải có, phải mờ, phải nói thiếu bao nhiêu
  const rd=nut('rd="6"');
  if(!rd) throw new Error("hết tiền là nút Giải chấp biến mất — đúng lỗi đang sửa");
  if(!/disabled/.test(rd)) throw new Error("không đủ tiền mà nút Giải chấp vẫn bấm được");
  const thieu=Math.round(M.BOARD[6].p*M.CFG.redeem)-q.cash;
  if(h.indexOf("thiếu")<0 || h.indexOf(String(thieu))<0)
    throw new Error("không nói thiếu bao nhiêu nữa mới giải chấp được");

  // ô có công trình: Thế chấp và Bán phải HIỆN, mờ, và có lý do bằng chữ
  for(const [k,ten] of [['m="8"',"Thế chấp"],['s="8"',"Bán"]]){
    const b=nut(k);
    if(!b) throw new Error("đất có công trình thì nút "+ten+" biến mất, không một chữ giải thích");
    if(!/disabled/.test(b)) throw new Error("đất có công trình mà nút "+ten+" vẫn bấm được");
  }
  if(h.indexOf("bán công trình trước")<0)
    throw new Error("không nói vì sao đất có công trình chưa thế chấp / bán được");

  // và luật cũ vẫn giữ: đã thế chấp thì KHÔNG có Thế chấp / Bán / Đấu giá
  for(const k of ['m="6"','s="6"','auc="6"'])
    if(h.indexOf('data-'+k)>=0) throw new Error("đất đang thế chấp mà vẫn hiện nút data-"+k);
}, true);


/* ===== GIẢI THỂ =====
   Rút khỏi ván giữa đường. Ba thứ dễ vỡ nhất, test khoá từng cái:
     · **lượt phải tự sang người kế** — y hệt cái bẫy của phá sản: người vừa
       rút không bấm được *Kết thúc lượt* (myMove() chặn người đã chết) mà
       người khác thì chưa tới lượt để bấm hộ -> ván đứng im vĩnh viễn;
     · **đất KHÔNG đóng băng** — đây là chỗ khác phá sản, lỡ tay copy nhánh
       phá sản là đất nằm đắp chiếu;
     · **tiền còn lại không chảy sang ai** — chia là mở đường tiếp tay.
   Cả ba người đều để là NGƯỜI THẬT: bot thì nextTurn() hẹn giờ takeTurn()
   chạy lén sau khi test xong. */
await T("giải thể: trả hết, đất về sàn không đóng băng, lượt tự sang người kế", ()=>{
  M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=false;});
  const p=G.players[0], c=G.players[1];
  G.cur=0; G.oi=G.order.indexOf(0); G.phase="acted";
  [1,3,6,8].forEach(i=>{G.props[i].own=0;});
  G.props[6].houses=2;                    // công trình phải bị phá dỡ
  G.props[8].mortg=true;                  // ô thế chấp: ngân hàng siết, thu 0$
  p.cash=150; p.bank=150;      // đủ trả cả 150 ngân hàng + 200 chủ nợ
  p.debts.push({to:1,amount:200,rate:.14,bornGo:0,reason:"thuê"});
  const truoc=c.cash, so=M.giaiTheSo(p);
  if(so.nO!==4) throw new Error("đếm sai số ô: "+so.nO);
  if(so.thieu) throw new Error("thế cờ này phải đủ tiền trả, mà báo thiếu "+so.thieu);

  M.giaiThe(p);

  if(!p.dead) throw new Error("giải thể rồi mà vẫn còn sống");
  if(!p.quit) throw new Error("thiếu cờ quit — bảng theo dõi sẽ ghi 'phá sản'");
  if(p.cash!==0||p.bank!==0||p.debts.length)
    throw new Error("sổ sách chưa sạch: cash="+p.cash+" bank="+p.bank+" nợ="+p.debts.length);
  if(c.cash!==truoc+200) throw new Error("chủ nợ nhận "+(c.cash-truoc)+", cần đủ 200");
  const con=G.props.filter(x=>x.own===0);
  if(con.length) throw new Error(con.length+" ô chưa về sàn");
  for(const i of [1,3,6,8]){
    const pr=G.props[i];
    if(pr.frozen>G.turnNo) throw new Error("ô "+i+" bị ĐÓNG BĂNG — giải thể thì không được đóng băng");
    if(pr.houses) throw new Error("ô "+i+" chưa phá dỡ công trình");
    if(pr.mortg) throw new Error("ô "+i+" còn cờ thế chấp");
  }
  if(G.cur===0) throw new Error("lượt vẫn đứng ở người đã rút — ván treo vĩnh viễn");
  if(G.phase!=="roll") throw new Error("pha '"+G.phase+"' — phải sang lượt mới");
}, true);

await T("giải thể lúc nợ nhiều hơn tài sản: chủ nợ mất phần thiếu, không ai được bù", ()=>{
  M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=false;});
  const p=G.players[0], c=G.players[1];
  G.cur=0; G.oi=G.order.indexOf(0); G.phase="acted";
  p.cash=0; p.bank=1000;                  // nợ ngân hàng quá tay, không đất nào
  p.debts.push({to:1,amount:300,rate:.14,bornGo:0,reason:"thuê"});
  const truoc=c.cash, so=M.giaiTheSo(p);
  if(so.thieu!==1300) throw new Error("tính thiếu sai: "+so.thieu);
  M.giaiThe(p);
  if(c.cash!==truoc) throw new Error("chủ nợ nhận thêm "+(c.cash-truoc)+" từ cái túi rỗng");
}, true);

await T("giải thể xong mà còn tiền thì số đó rời sàn, không chia cho ai", ()=>{
  M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=false;});
  const p=G.players[0];
  G.cur=0; G.oi=G.order.indexOf(0); G.phase="acted";
  p.cash=900; p.bank=0;
  const tong=G.players.reduce((s,x)=>s+x.cash,0);
  M.giaiThe(p);
  const sau=G.players.reduce((s,x)=>s+x.cash,0);
  if(sau!==tong-900) throw new Error("tổng tiền mặt cả bàn đổi "+(sau-(tong-900))+
    " — tiền của người rút phải biến mất, không chảy sang ai");
}, true);

await T("giải thể còn lại một người thì ván kết thúc", ()=>{
  M.setNPlayers(2); M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=false;});
  G.cur=0; G.oi=G.order.indexOf(0); G.phase="acted";
  M.giaiThe(G.players[0]);
  if(G.phase!=="over") throw new Error("pha '"+G.phase+"' — còn một người thì phải kết thúc");
  M.setNPlayers(3);
}, true);

/* Nút này là cửa một chiều nên phải qua bảng hỏi lại, và theo luật của bảng
   Quản lý tài sản: ngoài lượt thì MỜ KÈM LÝ DO, không biến mất. */
await T("bảng quản lý có nút Giải thể: trong lượt bấm được, ngoài lượt mờ kèm lý do", ()=>{
  M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=false;});
  G.props[6].own=0; G.players[0].cash=500;

  G.cur=0; G.oi=G.order.indexOf(0);
  M.openManage();
  let h=M.getCapture()||"";
  let m=h.match(/<button class="mini"[^>]*id="mQuit"[^>]*>/);
  if(!m) throw new Error("không có nút Giải thể trong bảng quản lý");
  if(/disabled/.test(m[0])) throw new Error("tới lượt mình mà nút Giải thể vẫn mờ");
  if(h.indexOf("không đóng băng")<0) throw new Error("không nói rõ đất sẽ không bị đóng băng");

  G.cur=1;
  M.openManage();
  h=M.getCapture()||"";
  m=h.match(/<button class="mini"[^>]*id="mQuit"[^>]*>/);
  if(!m) throw new Error("ngoài lượt thì nút Giải thể biến mất — phải mờ kèm lý do");
  if(!/disabled/.test(m[0])) throw new Error("ngoài lượt mà nút Giải thể vẫn bấm được");
  if(h.indexOf("chờ tới lượt bạn mới giải thể được")<0)
    throw new Error("nút mờ mà không nói vì sao");
}, true);

await T("bảng hỏi lại bày đúng con số của giaiTheSo()", ()=>{
  M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=false;});
  const p=G.players[0];
  G.cur=0; G.oi=G.order.indexOf(0);
  [1,3].forEach(i=>{G.props[i].own=0;});
  p.cash=250; p.bank=120;
  const so=M.giaiTheSo(p);
  M.xacNhanGiaiThe(p);
  const h=M.getCapture()||"";
  for(const [ten,v] of [["thanh lý",so.pot],["nợ ngân hàng",so.bank],["còn lại",so.left]])
    if(h.indexOf(v.toLocaleString("vi-VN"))<0)
      throw new Error("bảng hỏi lại không bày "+ten+" ("+v+")");
  if(h.indexOf("Không lùi lại được")<0) throw new Error("không cảnh báo là không lùi được");
  if(h.indexOf('id="qGo"')<0||h.indexOf('id="qBack"')<0)
    throw new Error("thiếu nút Giải thể / Quay lại");
  if(p.dead) throw new Error("chỉ MỞ bảng hỏi lại mà đã giải thể luôn");
}, true);

/* ===== THUE TAI SAN LUY TIEN =====
   Hai thu de sai nhat: (a) quen von cong trinh trong co so thue - do chinh la
   lo ro cu, thang om 10 o biet thu nop y het thang om 10 o dat trong; (b) tinh
   luy tien thanh "nhay bac la danh lai tu dau tren TOAN BO", tao vach da kieu
   them 1$ tai san thi thue gap doi. */
await T("thue tinh CA von cong trinh, khong chi gia dat", ()=>{
  M.newGame();
  const G=M.getS(), q=G.players[0];
  G.props[1].own=0;
  const chiDat=M.taxBase(q);
  if(chiDat!==M.BOARD[1].p) throw new Error("co so thue dat trong sai: "+chiDat);
  G.props[1].houses=3;
  const von=3*M.houseCost(1);
  if(M.taxBase(q)!==M.BOARD[1].p+von)
    throw new Error("xay 3 can ma co so thue chi "+M.taxBase(q)+", can "+(M.BOARD[1].p+von)
      +" - cong trinh lai duoc mien thue, dung loi dang sua");
  if(M.propTaxOf(q)<=Math.round(chiDat*M.CFG.taxBands[0][1]))
    throw new Error("xay nha ma thue khong tang");
}, true);

await T("luy tien danh theo PHAN VUOT, khong co vach da", ()=>{
  const B=M.CFG.taxBands, moc=B[0][0];
  const thue=co=>{ let t=0,con=co; for(const [r,k] of B){const ph=Math.min(con,r);t+=ph*k;con-=ph;if(con<=0)break;} return Math.round(t); };
  const tai=thue(moc), hon=thue(moc+100);
  if(hon<=tai) throw new Error("vuot bac ma thue khong tang");
  if(hon-tai>100*B[1][1]+1)
    throw new Error("them 100$ tai san ma thue tang "+(hon-tai)+"$ - dang danh lai tren TOAN BO, "
      +"phai chi danh phan vuot (toi da "+Math.round(100*B[1][1])+"$)");
  if(thue(420)!==Math.round(420*B[0][1]))
    throw new Error("nguoi giua ban (co so ~420$ theo so do that) da bi danh qua bac 1");
}, true);

await T("om ca ban thi thue vuot tien luong", ()=>{
  M.newGame();
  const G=M.getS(), q=G.players[0];
  G.props.forEach((pr,i)=>{ if(M.BOARD[i].t==="p"){ pr.own=0; pr.houses=5; } });
  const t=M.propTaxOf(q);
  if(t<=M.CFG.salary)
    throw new Error("om ca ban day biet thu ma thue moi "+t+"$ < luong "+M.CFG.salary
      +"$ - di vong quanh van LAI, guong vay-xay-tra khong bi chan");
}, true);

/* ===== THE CA BAN =====
   Diem khac moi la the khac: mot nguoi boc, MOI NGUOI con song deu mat tien.
   Hai cai bay: (a) chi tru tien nguoi boc -> la the thanh la thuong; (b) mo
   bang huy dong von cho nguoi o xa -> lot dang chay tren may nguoi boc, tuc
   bat nguoi boc tu tay chon ban o dat nao cua nguoi ta. Ca hai deu phai khoa. */
for(const [ten,bo] of [["Co Hoi","CHANCE"],["Khi Van","CHEST"]])
await T("la CA BAN cua "+ten+": ca ban cung mat tien, khong ai phai bam ho", async()=>{
  M.setNPlayers(4); M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=false;});          // NGUOI THAT het: bay (b) moi lo ra
  G.cur=0; G.oi=G.order.indexOf(0);
  // ai cung co dat + cong trinh + no, de moi la deu cham toi
  [1,3,6,8,11,13,16,18].forEach((o,k)=>{ G.props[o].own=k%4; G.props[o].houses=2; });
  G.players.forEach(x=>{ x.cash=900; x.bank=300; });
  const truoc=G.players.map(x=>x.cash);
  const la=(ten==="Co Hoi"?M.CHANCE:M.CHEST).filter(c=>c.chung);
  let thuDuoc=0;
  for(const c of la){
    const t0=G.players.map(x=>x.cash);
    await c.f(G.players[0]);
    const doi=G.players.map((x,k)=>x.cash-t0[k]);
    const soNguoiDoi=doi.filter(v=>v!==0).length;
    if(soNguoiDoi<2)
      throw new Error("la '"+M.plain(c.m).slice(0,40)+"...' chi doi tien cua "+soNguoiDoi
        +" nguoi — the CA BAN ma chi cham toi mot nguoi");
    if(doi.some(v=>v<0)) thuDuoc++;
  }
  if(!thuDuoc) throw new Error(ten+" khong co la CA BAN nao THU tien — chi toan phat tien");
  const sau=G.players.map(x=>x.cash);
  if(sau.every((v,k)=>v===truoc[k])) throw new Error("khong ai doi tien gi ca");
}, true);

await T("la CA BAN danh NANG vao nguoi giau hon", async()=>{
  M.setNPlayers(2); M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=false; x.cash=5000; x.bank=0;});
  G.cur=0; G.oi=G.order.indexOf(0);
  // nguoi 0 om 6 o day biet thu, nguoi 1 chi co 1 o dat trong
  [1,3,6,8,11,13].forEach(o=>{ G.props[o].own=0; G.props[o].houses=5; });
  G.props[16].own=1;
  const bong=M.CHANCE.find(c=>c.chung&&/bong bóng/.test(c.m));
  if(!bong) throw new Error("khong tim thay la bong bong");
  const a0=G.players[0].cash, a1=G.players[1].cash;
  await bong.f(G.players[0]);
  const mat0=a0-G.players[0].cash, mat1=a1-G.players[1].cash;
  if(!(mat0>mat1*3))
    throw new Error("nguoi om 6 o biet thu mat "+mat0+"$, nguoi 1 o dat trong mat "+mat1
      +"$ — la nay phai danh theo QUY MO tai san thi moi can duoc nguoi dan dau");
}, true);

/* ===== SU KIEN TU SINH =====
   Cam ket voi chu du an: "random, nhung TOI DA 20 vong phai co 1 su kien".
   Ba thu de vo:
     (a) hoan su kien lai khi dang co hieu ung keo dai -> khoang cach vuot 20.
         Ban dau viet dung kieu do, do ra 21 vong. Phai boc sang nhom TUC THI.
     (b) hai hieu ung keo dai chong nhau -> khong ai lan ra noi tien thue dang
         nhan may.
     (c) hieu ung het han ma khong go -> lai suat / tien thue ket vinh vien. */
await T("su kien: khoang cach luon nam trong skMin..skMax", async()=>{
  const B=M.CFG;
  if(!(B.skMin>0&&B.skMax>=B.skMin)) throw new Error("CFG.skMin/skMax vo ly");
  M.setNPlayers(3); M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=true;});
  let lanTruoc=G.round, max=0, min=999, n=0, guard=0;
  while(G.phase!=="over" && G.round<=140 && guard++<20000){
    const n0=G.skDa.length, vongVaoLuot=G.round;   // takeTurn() co the tu sang vong
    await M.takeTurn();
    if(G.skDa.length>n0){
      const k=vongVaoLuot-lanTruoc;
      if(k>max) max=k; if(k<min) min=k; n++; lanTruoc=vongVaoLuot;
    }
    if(G.phase==="over") break;
    M.nextTurn();
  }
  if(n<3) throw new Error("chi no "+n+" su kien trong 140 vong — qua thua");
  if(max>B.skMax) throw new Error("khoang cach dai nhat "+max+" vong, cam ket la toi da "+B.skMax);
  if(min<1) throw new Error("khoang cach "+min+" vong — no don dap");
}, true);

await T("su kien keo dai: co hieu luc roi TU GO khi het han", async()=>{
  M.setNPlayers(3); M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=true;});
  G.props[1].own=0; G.props[3].own=0;
  const keo=M.SUKIEN.filter(e=>e.keo);
  if(keo.length<2) throw new Error("phai co it nhat 2 su kien keo dai");
  for(const e of keo){
    const k=e.keo();
    G.sk={ten:e.ten,lai:k.lai||0,thue:k.thue||1,camXay:!!k.camXay,het:G.round+k.so};
    const q=G.players[0];
    if(k.lai){
      const co=M.bankRate(q);
      G.sk=null; const khong=M.bankRate(q);
      // bankRate() co SAN 4%, nen la giam lai khong phai luc nao cung giam du
      // bien do dat ra. Kiem HUONG + san, dung kiem bang dung.
      if(k.lai>0 && !(co>khong)) throw new Error("'"+e.ten+"' tang lai ma bankRate khong tang");
      if(k.lai<0 && !(co<khong||khong<=.04+1e-9))
        throw new Error("'"+e.ten+"' ha lai ma bankRate khong giam ("+co+" vs "+khong+")");
      if(co<.04-1e-9) throw new Error("bankRate "+co+" thung san 4%");
      G.sk={ten:e.ten,lai:k.lai,thue:k.thue||1,camXay:!!k.camXay,het:G.round+k.so};
    }
    if(k.thue!==undefined && k.thue!==1){
      G.props[1].houses=0;
      const co=M.rentOf(1,7);
      G.sk=null; const khong=M.rentOf(1,7);
      if(co===khong) throw new Error("'"+e.ten+"' dat thue x"+k.thue+" ma rentOf khong doi");
      G.sk={ten:e.ten,lai:k.lai||0,thue:k.thue,camXay:!!k.camXay,het:G.round+k.so};
    }
    if(k.camXay){
      G.buildAt=1;
      if(M.canBuild(G.players[0],1)) throw new Error("'"+e.ten+"' ma van xay duoc");
      if(!/chua xay duoc|chưa xây được/.test(M.buildBlock(G.players[0],1)))
        throw new Error("cam xay ma khong noi ly do: "+M.buildBlock(G.players[0],1));
    }
    // het han -> phai tu go
    G.round=G.sk.het+1;
    await M.suKienDenHen();
    if(G.sk) throw new Error("'"+e.ten+"' het han roi ma van con hieu luc");
  }
}, true);

await T("su kien: dang co hieu ung keo dai thi chi boc nhom TUC THI", async()=>{
  M.setNPlayers(3); M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=true;});
  G.sk={ten:"Gia lap",lai:0,thue:1,camXay:false,het:G.round+99};
  G.skNext=G.round;                 // toi han ngay
  const truoc=G.sk;
  await M.suKienDenHen();
  if(G.skDa.length===0) throw new Error("toi han ma khong no gi — dang HOAN lai, pha cam ket 20 vong");
  if(G.sk!==truoc) throw new Error("da chong them mot hieu ung keo dai nua len");
}, true);

await T("su kien keo dai song DUNG so vong da hua", async()=>{
  /* Mo ta ghi "trong 3 vong" thi phai la 3, khong phai 4. Lan dau dat
     het=round+so nen hieu ung song qua round..round+so = so+1 vong, va dai bang
     hien "con 4 vong" cho la ghi "trong 3 vong". Chi mo bang trinh duyet that
     moi thay. */
  M.setNPlayers(3); M.newGame();
  const G=M.getS();
  G.players.forEach(x=>{x.bot=true;});
  for(const e of M.SUKIEN.filter(x=>x.keo)){
    const so=e.keo().so;
    const hua=(e.mo.match(/trong (\d+) v/)||[])[1];
    if(hua && +hua!==so) throw new Error("'"+e.ten+"': mo ta hua "+hua+" vong ma keo() tra "+so);
    G.sk=null; G.skNext=G.round; G.skDa=[];
    // ep dung la nay bang cach cho cac la khac ra khoi lua chon: dat truc tiep
    const bd=G.round;
    G.sk={ten:e.ten,lai:e.keo().lai||0,thue:e.keo().thue||1,camXay:!!e.keo().camXay,het:bd+so-1};
    let song=0;
    for(let r=bd;r<bd+so+3;r++){
      G.round=r;
      await M.suKienDenHen();
      if(G.sk) song++; else break;
    }
    if(song!==so) throw new Error("'"+e.ten+"' song "+song+" vong, mo ta hua "+so);
  }
}, true);

/* ===== CHAN VONG XOAY THE CHAP =====
   Lo hong cu: nut Giai chap xoa sach bo dem han (aucN=0, aucGo=null), nen
   "the chap -> giai chap -> the chap lai" lam o dat KHONG BAO GIO ra dau gia,
   ma chi ton 5% gia dat moi vong xoay -> duong vay 5%/vong, RE HON MOI HANG
   tin dung (AAA 6% ... C 18%). Hai khoa: phi tang dan + nghi bat buoc. */
await T("xoay the chap: phi giai chap tang dan, co tran", ()=>{
  M.newGame();
  const G=M.getS(), q=G.players[0], i=6;
  G.props[i].own=0; G.props[i].rdN=0;
  const g0=M.giaGiaiChap(i);
  if(g0!==Math.round(M.BOARD[i].p*M.CFG.redeem))
    throw new Error("lan dau phai dung CFG.redeem, ra "+g0);
  let truoc=g0;
  for(let n=1;n<=3;n++){
    G.props[i].rdN=n;
    const g=M.giaGiaiChap(i);
    if(!(g>truoc)) throw new Error("xoay lan "+n+" ma gia khong tang ("+g+" vs "+truoc+")");
    truoc=g;
  }
  G.props[i].rdN=50;                       // xoay rat nhieu lan
  if(M.tyGiaiChap(i)>M.CFG.redeemMax+1e-9)
    throw new Error("vuot tran redeemMax: "+M.tyGiaiChap(i));
}, true);

await T("xoay the chap: tien xoay phai DAT HON vay ngan hang sau vai lan", ()=>{
  M.newGame();
  const i=39;                              // o dat dat nhat
  const G=M.getS(); G.props[i].own=0;
  const cam=M.BOARD[i].p*M.CFG.mortgage;   // tien cam duoc khi the chap
  const han=2;                             // aucHan cho dat trong
  const laiC=M.TIERS[M.TIERS.length-1].rate;   // hang C, lai dat nhat
  let lanDat=0;
  for(let n=0;n<8;n++){
    G.props[i].rdN=n;
    const phi=M.giaGiaiChap(i)-Math.round(cam);
    const laiThuc=phi/cam/han;              // lai thuc moi vong tren so tien dang cam
    if(laiThuc>laiC){ lanDat=n+1; break; }
  }
  if(!lanDat) throw new Error("xoay 8 lan van re hon vay hang C — phi tang chua du");
  if(lanDat>4) throw new Error("phai toi lan thu "+lanDat+" moi dat hon hang C — tang qua cham");
}, true);

await T("xoay the chap: giai chap xong phai NGHI, khong the chap lai ngay", ()=>{
  M.newGame();
  const G=M.getS(), q=G.players[0], i=6;
  G.props[i].own=0; q.cash=5000;
  M.doMortgage(q,i);
  if(!G.props[i].mortg) throw new Error("the chap lan dau that bai");
  // giai chap thu cong dung nhu handler cua bang quan ly
  const pr=G.props[i];
  q.cash-=M.giaGiaiChap(i);
  pr.mortg=false; pr.aucN=0; pr.aucGo=null;
  pr.rdN=(pr.rdN||0)+1; pr.rdNghi=G.round+M.CFG.mortgageRest;

  if(M.nghiConLai(i)!==M.CFG.mortgageRest)
    throw new Error("nghi "+M.nghiConLai(i)+" vong, cau hinh la "+M.CFG.mortgageRest);
  if(M.doMortgage(q,i)!==0) throw new Error("dang nghi ma VAN the chap lai duoc — vong xoay chua bi chan");
  if(G.props[i].mortg) throw new Error("dang nghi ma co the chap that");
  G.round+=M.CFG.mortgageRest;             // het ky nghi
  if(M.nghiConLai(i)!==0) throw new Error("het ky nghi ma van con "+M.nghiConLai(i));
  if(M.doMortgage(q,i)===0) throw new Error("het nghi roi ma van khong the chap duoc");
}, true);

await T("o doi chu thi XOA sach so lan da xoay", ()=>{
  M.newGame();
  const G=M.getS(), q=G.players[0], i=6;
  G.props[i].own=0; G.props[i].rdN=4; G.props[i].rdNghi=G.round+9;
  M.doSell(q,i,false);                     // ban chu dong -> o ve san
  if(G.props[i].rdN!==0||G.props[i].rdNghi!==0)
    throw new Error("ban roi ma con rdN="+G.props[i].rdN+" rdNghi="+G.props[i].rdNghi
      +" — chu moi se phai tra "+Math.round(100*M.CFG.redeemMax)+"% ngay lan giai chap dau");
}, true);

console.log("\n"+ok+" pass, "+fail+" fail");
