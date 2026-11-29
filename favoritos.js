import { cleanIds } from './seleccion-modelo.js';
const issues=new Map();
export function storageIssues(){return [...new Set(issues.values())];}
export function read(key){
  try{
    const raw=localStorage.getItem(key);
    if(raw===null){issues.delete(key+':read');return [];}
    const parsed=JSON.parse(raw),ids=cleanIds(parsed,key==='pm-compare'?3:100);
    if(!Array.isArray(parsed)||JSON.stringify(ids)!==JSON.stringify(parsed))issues.set(key+':read','Se ignoraron referencias inválidas o duplicadas del almacenamiento local.');
    else issues.delete(key+':read');
    return ids;
  }catch{issues.set(key+':read','No pudimos leer la selección local. El almacenamiento puede estar bloqueado o contener datos dañados.');return [];}
}
export function save(key,ids){
  try{localStorage.setItem(key,JSON.stringify(cleanIds(ids,key==='pm-compare'?3:100)));issues.delete(key+':read');issues.delete(key+':write');return true;}
  catch{issues.set(key+':write','No se pudo guardar el cambio. Revisá los permisos o el espacio del almacenamiento local.');return false;}
}
export function commit(key,ids){
  if(!save(key,ids))return false;
  document.dispatchEvent(new CustomEvent('selectionchange',{detail:{key}}));return true;
}
