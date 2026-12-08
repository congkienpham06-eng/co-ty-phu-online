const hx=h=>{h=h.replace("#","");return [0,2,4].map(i=>parseInt(h.substr(i,2),16));};
const L=c=>{const s=hx(c).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});
  return .2126*s[0]+.7152*s[1]+.0722*s[2];};
const CR=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const T={light:{panel:"#FFFFFF",panel2:"#F8F9FA",ground:"#F3F4F5",sunk:"#E9EBEE",
   ink:"#13171A",ink2:"#49525A",ink3:"#777F87",rule:"#D7DBDF",
   brand:"#15503C",brandInk:"#FFFFFF",debit:"#9B2C20",
   r1:"#157F55",r2:"#B07D00",r3:"#B5381B",r4:"#7B1228"},
 dark:{panel:"#171A1E",panel2:"#1D2126",ground:"#0E1114",sunk:"#111418",
   ink:"#E7EAEC",ink2:"#A3AAB1",ink3:"#757D85",rule:"#2D3338",
   brand:"#4FBE8E",brandInk:"#0E1114",debit:"#E8766A",
   r1:"#48B389",r2:"#DCAB2B",r3:"#E2663C",r4:"#E0526B"}};
for(const mode of ["light","dark"]){
  const t=T[mode]; console.log("== "+mode.toUpperCase());
  const pairs=[["chữ chính / thẻ",t.ink,t.panel,4.5],["chữ chính / nền",t.ink,t.ground,4.5],
   ["chữ phụ / thẻ",t.ink2,t.panel,4.5],["nhãn mờ / thẻ",t.ink3,t.panel,3],
   ["nhãn mờ / thẻ chìm",t.ink3,t.panel2,3],["chữ nút / nút",t.brandInk,t.brand,4.5],
   ["số nợ đỏ / thẻ",t.debit,t.panel,4.5],
   ["hạng AAA / thẻ",t.r1,t.panel,3],["hạng A / thẻ",t.r2,t.panel,3],
   ["hạng B / thẻ",t.r3,t.panel,3],["hạng C / thẻ",t.r4,t.panel,3],
   ["đường kẻ / thẻ",t.rule,t.panel,1.2]];
  for(const [n,a,b,min] of pairs){
    const r=CR(a,b), ok=r>=min;
    console.log("  "+(ok?"PASS":"WARN")+"  "+n.padEnd(20)+r.toFixed(2)+":1  (cần ≥"+min+")");
  }
}
