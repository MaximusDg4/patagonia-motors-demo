import assert from 'node:assert/strict';
import fs from 'node:fs';
import {calculate,eligible,shareParams,terms} from '../js/financiacion-modelo.js';
const data=JSON.parse(fs.readFileSync('data/vehiculos.json'));
assert.ok(data.filter(eligible).length);for(const estado of ['Vendido','Oculto','Reservado'])assert.equal(eligible({...data[0],estado}),false);
for(const precio of [null,0,-1,NaN])assert.equal(eligible({...data[0],precio}),false);
assert.equal(eligible({...data[0],oculto:true}),false);
const zero=calculate({price:12000,cash:0,annual:0,months:12});assert.equal(zero.payment,1000);assert.equal(zero.interests,0);assert.equal(zero.total,12000);
const sample=calculate({price:100000,cash:20000,trade:10000,annual:12,months:12});assert.equal(sample.principal,70000);assert.equal(sample.rate,.01);assert.ok(Math.abs(sample.payment-6219.4152)<.01);assert.equal(sample.rows.at(-1).balance,0);
for(const months of terms)for(const annual of [0,.01,40,200])for(const cash of [0,29.99,100]){const s=calculate({price:100,cash,annual,months});assert.equal(s.rows.at(-1).balance,0);assert.equal(Math.round(s.rows.reduce((a,r)=>a+r.capital,0)*100),Math.round(s.principal*100));assert.equal(Math.round((s.total-s.principal)*100),Math.round(s.interests*100));assert.ok(s.rows.every(r=>Object.values(r).every(x=>Number.isFinite(x)&&x>=0)));}
for(const change of [{cash:-1},{trade:-1},{cash:90000,trade:20000},{annual:-1},{annual:201},{months:0},{price:0},{cash:NaN}])assert.throws(()=>calculate({price:100000,cash:0,annual:40,months:36,...change}));
const p=shareParams(2,sample);assert.equal(p.get('vehiculo'),'2');assert.equal(p.get('usado'),'10000');assert.deepEqual([...p.keys()],['vehiculo','anticipo','usado','plazo','tna']);
console.log('Financiación: elegibilidad, fórmula francesa, 0%, redondeo, saldo cero, usado, validaciones y URL sin datos personales: OK');
