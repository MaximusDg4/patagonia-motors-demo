import {hasPrice,publicVehicle} from './catalogo-modelo.js';
export const opportunities=data=>data.filter(v=>publicVehicle(v)&&v.oportunidad===true);
export function offerDetails(v){
 const previous=hasPrice(v)&&Number.isFinite(v.precioAnterior)&&v.precioAnterior>v.precio?v.precioAnterior:null;
 const discount=previous&&Number.isFinite(v.descuento)&&v.descuento>0&&v.descuento<=100?v.descuento:null;
 return {previous,discount};
}
export const localDate=(date=new Date())=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export function validVisitDate(value,today=localDate()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const [y,m,d]=value.split('-').map(Number),date=new Date(y,m-1,d,12);
 return date.getFullYear()===y&&date.getMonth()===m-1&&date.getDate()===d&&value>=today;
}
export const phoneValid=s=>/^[\d\s+().-]+$/.test(s)&&s.replace(/\D/g,'').length>=8&&s.replace(/\D/g,'').length<=15;
export const contactReasons=['Información sobre vehículos','Compra de vehículos','Venta de mi vehículo','Permutas','Financiación','Coordinar una visita','Consulta general'];
