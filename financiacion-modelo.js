import { hasPrice, normalize } from './catalogo-modelo.js';
export const terms=[12,24,36,48,60];
export const eligible=v=>normalize(v.estado)==='disponible'&&!v.oculto&&hasPrice(v)&&['ARS','USD'].includes(v.moneda);
export function calculate({price,cash,trade=0,annual,months}) {
  if (![price,cash,trade,annual,months].every(Number.isFinite)||price<=0||price>1e12||cash<0||trade<0||cash+trade>price||annual<0||annual>200||!terms.includes(months)) throw new Error('Revisá los importes: efectivo y usado no pueden superar el precio. La TNA debe estar entre 0 y 200%.');
  const cents=n=>Math.round(n*100),principal=cents(price)-cents(cash)-cents(trade),rate=annual/1200;
  if(principal<0)throw new Error('La entrega supera el precio.');
  const payment=principal===0?0:rate===0?principal/months:principal*rate/(-Math.expm1(-months*Math.log1p(rate)));
  let balance=principal;const rows=[];
  for(let n=1;n<=months;n++) {const interest=Math.round(balance*rate);const amort=n===months?balance:Math.min(balance,Math.max(0,Math.round(payment)-interest));const amount=amort+interest;balance-=amort;rows.push({n,amount:amount/100,capital:amort/100,interest:interest/100,balance:balance/100});}
  const total=rows.reduce((s,r)=>s+cents(r.amount),0)/100,interests=rows.reduce((s,r)=>s+cents(r.interest),0)/100;
  return {price,cash,trade,principal:principal/100,rate,months,annual,payment:Math.round(payment)/100,interests,total,cost:(cents(cash)+cents(trade)+cents(total))/100,rows};
}
export function shareParams(id,s){return new URLSearchParams({vehiculo:String(id),anticipo:String(s.cash),usado:String(s.trade),plazo:String(s.months),tna:String(s.annual)});}
