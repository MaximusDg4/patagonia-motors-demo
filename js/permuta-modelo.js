import {publicVehicle} from './catalogo-modelo.js';
export const tradeEligible=v=>publicVehicle(v)&&['ARS','USD'].includes(v.moneda);
export function tradeCalculation({price,value,cash,currency,targetCurrency}){
 if(currency!==targetCurrency)throw Error('Expresá ambos vehículos en la misma moneda. No se realizan conversiones.');
 if(![price,value,cash].every(Number.isFinite)||price<=0||price>1e12||value<0||value>1e12||cash<0||cash>1e12)throw Error('Ingresá importes válidos, no negativos, de hasta un billón. El vehículo deseado debe tener precio definido.');
 const p=Math.round(price*100),v=Math.round(value*100),c=Math.round(cash*100),difference=Math.max(0,p-v),favor=Math.max(0,v-p);
 if(c>difference)throw Error('La entrega en efectivo no puede superar la diferencia pendiente.');
 return {price:p/100,value:v/100,cash:c/100,difference:difference/100,balance:(difference-c)/100,favor:favor/100};
}
export function financeTradeParams(id,s){return new URLSearchParams({vehiculo:String(id),usado:String(s.value),anticipo:String(s.cash),saldo:String(s.balance)});}
export const PHOTO_LIMIT=6,PHOTO_BYTES=5*1024*1024;
export function photoSignature(bytes,type){return type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:type==='image/png'?[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v):type==='image/webp'?String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP':false;}
export function photoError(file,count){if(count>=PHOTO_LIMIT)return 'Podés agregar hasta seis fotografías.';if(!/\.(jpe?g|png|webp)$/i.test(file.name)||!['image/jpeg','image/png','image/webp'].includes(file.type))return 'Formato no admitido. Usá JPG, JPEG, PNG o WebP.';if(file.size<=0||file.size>PHOTO_BYTES)return 'Cada fotografía debe pesar entre 1 byte y 5 MB.';return '';}
