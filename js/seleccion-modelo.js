import { normalize, category, hasPrice, publicVehicle } from './catalogo-modelo.js';
import { equipmentGroups } from './detalle-modelo.js';

export function cleanIds(value, limit = 100) {
  return Array.isArray(value) ? [...new Set(value.filter(id => Number.isSafeInteger(id) && id > 0))].slice(0,limit) : [];
}
export function sharedIds(search, data) {
  const params=new URLSearchParams(search), raw=params.get('ids');
  if(raw===null)return null;
  const parts=raw.split(',');
  const ids=cleanIds(parts.filter(v=>/^[1-9]\d*$/.test(v)).map(Number));
  const valid=ids.filter(id=>data.some(v=>v.id===id&&publicVehicle(v))).slice(0,3);
  return { ids:valid, invalid:parts.length>3||valid.length!==parts.length||!valid.length };
}
export function favoriteRows(data, ids, query='', order='agregados-desc') {
  const terms=normalize(query).split(/\s+/).filter(Boolean);
  const rows=ids.map((id,index)=>({id,index,vehicle:data.find(v=>v.id===id)})).filter(item=>{
    const v=item.vehicle;
    const text=v&&!v.oculto&&(publicVehicle(v)||normalize(v.estado)==='vendido')?normalize(v.marca+' '+v.modelo+' '+v.version):'publicacion no disponible';
    return terms.every(t=>text.includes(t));
  });
  return rows.sort((a,b)=>{
    if(order.startsWith('agregados'))return (a.index-b.index)*(order.endsWith('desc')?-1:1);
    const av=a.vehicle,bv=b.vehicle;
    if(!av||av.oculto||normalize(av.estado)==='oculto')return 1;
    if(!bv||bv.oculto||normalize(bv.estado)==='oculto')return -1;
    const direction=order.endsWith('desc')?-1:1;
    if(order.startsWith('precio')){
      if(av.moneda!==bv.moneda)return av.moneda.localeCompare(bv.moneda);
      if(hasPrice(av)!==hasPrice(bv))return hasPrice(av)?-1:1;
      return hasPrice(av)?(av.precio-bv.precio)*direction:0;
    }
    const field=order.startsWith('anio')?'anio':'kilometraje';
    return (av[field]-bv[field])*direction;
  });
}
export function equipmentValue(v, label) {
  // Una ausencia en la lista NO confirma que el equipo no esté incluido.
  const key=normalize(label);
  const confirmed=v.equipamientoConfirmado;
  if(confirmed&&typeof confirmed==='object'){
    const entry=Object.entries(confirmed).find(([name])=>normalize(name)===key);
    if(entry&&typeof entry[1]==='boolean')return entry[1]?'Incluido':'No incluido';
  }
  const items=equipmentGroups(v).flatMap(([,items])=>items);
  const aliases={abs:['abs','frenos abs'],sensores:['sensores','sensores de estacionamiento'], 'asistencias de conduccion':['asistencias de conduccion']};
  return items.some(item=>(aliases[key]||[key]).includes(normalize(item)))?'Incluido':'A consultar';
}
const value=v=>v===null||v===undefined||v===''?'A consultar':v;
export function comparisonGroups(vehicles) {
  const row=(label,fn,key=null,unit=null)=>({label,key,unit,values:vehicles.map(v=>value(fn(v)))});
  const field=(label,key,unit=null)=>row(label,v=>v[key],key,unit);
  const equipment={
    Seguridad:['Airbags','ABS','Control de estabilidad','Control de tracción','ISOFIX','Sensores','Asistencias de conducción'],
    Confort:['Aire acondicionado','Climatizador','Levantavidrios eléctricos','Dirección asistida','Cierre centralizado','Control crucero','Tapizado','Asientos eléctricos'],
    Tecnología:['Pantalla multimedia','Bluetooth','Android Auto','Apple CarPlay','Cámara de retroceso','Navegación GPS'],
    Exterior:['Llantas de aleación','Faros LED','Barras de techo','Espejos eléctricos']
  };
  // Incorporar equipo real no contemplado en el vocabulario inicial.
  for(const v of vehicles)for(const[group,items]of equipmentGroups(v))for(const item of items){
    const destination=equipment[group]||(equipment[group]=[]);
    if(!destination.some(x=>normalize(x)===normalize(item))&&!['frenos abs'].includes(normalize(item)))destination.push(item);
  }
  return [
    ['Información general',[field('Marca','marca'),field('Modelo','modelo'),field('Versión','version'),field('Año','anio'),field('Condición','condicion'),field('Kilometraje','kilometraje'),row('Carrocería',category),field('Color','color'),field('Puertas','puertas'),field('Plazas','plazas')]],
    ['Precio y disponibilidad',[row('Precio de venta',v=>hasPrice(v)?v.precio:'A consultar','precio'),field('Moneda','moneda'),row('Precio anterior',v=>hasPrice(v)&&Number.isFinite(v.precioAnterior)?v.precioAnterior:undefined),field('Disponibilidad','estado'),field('Fecha de ingreso','fechaIngreso')]],
    ['Motorización',[field('Motor','motor'),field('Cilindrada','cilindrada'),field('Potencia','potencia'),field('Torque','torque'),field('Combustible','combustible')]],
    ['Transmisión',[field('Transmisión','transmision'),field('Marchas','marchas'),field('Tracción','traccion')]],
    ['Dimensiones y capacidades',[field('Capacidad del tanque','capacidadTanque'),field('Capacidad del baúl','capacidadBaul')]],
    ...Object.entries(equipment).map(([group,items])=>[group,items.map(label=>row(label,v=>equipmentValue(v,label)))])
  ];
}
export function equivalent(values) { return values.every(v=>normalize(v)===normalize(values[0])); }
function comparableNumber(raw) {
  if(typeof raw==='number'&&Number.isFinite(raw))return {number:raw,unit:''};
  const match=String(raw).trim().match(/^(\d+(?:[.,]\d+)?)\s*(cv|hp|kw|l|litros|litro)$/i);
  return match?{number:Number(match[1].replace(',','.')),unit:normalize(match[2]).replace(/^litros?$/,'l')}:null;
}
export function highlightedIndices(row,vehicles) {
  if(!['precio','kilometraje','anio','potencia','capacidadBaul'].includes(row.key)||vehicles.length<2)return [];
  const values=row.values.map(comparableNumber);
  const best=[];
  const groups=row.key==='precio'?[...new Set(vehicles.map(v=>v.moneda))]:['all'];
  for(const group of groups){
    const indexes=values.map((_,i)=>i).filter(i=>group==='all'||vehicles[i].moneda===group);
    if(indexes.length<2||indexes.some(i=>!values[i]))continue;
    if(new Set(indexes.map(i=>values[i].unit)).size>1)continue;
    // Potencia y volumen solo con unidades explícitas comparables.
    if(['potencia','capacidadBaul'].includes(row.key)&&indexes.some(i=>!values[i].unit))continue;
    const nums=indexes.map(i=>values[i].number);
    if(new Set(nums).size===1)continue;
    const target=['precio','kilometraje'].includes(row.key)?Math.min(...nums):Math.max(...nums);
    best.push(...indexes.filter(i=>values[i].number===target));
  }
  return best;
}
