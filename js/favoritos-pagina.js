import { getVehicles, card, escapeHTML as esc, sync } from './vehiculos.js';
import { read, commit, storageIssues } from './favoritos.js';
import { normalize, publicVehicle } from './catalogo-modelo.js';
import { favoriteRows } from './seleccion-modelo.js';
import { similarVehicles } from './detalle-modelo.js';
import { setupConsultations } from './consulta.js';
import { confirmAction } from './dialogos.js';
import { toast, icon } from './ui.js';

export async function favoritesPage(){
  const grid=document.querySelector('#favorites-grid');if(!grid)return;
  let data=[],loaded=false,view='grid';
  try{view=localStorage.getItem('pm-favorites-view')==='list'?'list':'grid';}catch{}
  const query=document.querySelector('#favorites-query'),order=document.querySelector('#favorites-order');
  document.querySelector('#clear-favorites').disabled=true;
  function render(){
    if(!loaded)return;
    const ids=read('pm-favorites'),rows=favoriteRows(data,ids,query.value,order.value);
    const restore=!!document.activeElement?.closest('#favorites-grid');
    const compareFocus=document.activeElement?.dataset?.key==='pm-compare'?Number(document.activeElement.dataset.id):null;
    grid.setAttribute('aria-busy','false');grid.classList.toggle('list-view',view==='list');
    document.querySelector('#favorites-count').textContent=ids.length+' '+(ids.length===1?'vehículo guardado':'vehículos guardados');
    document.querySelector('#clear-favorites').disabled=!ids.length;
    document.querySelector('#favorites-storage').textContent=storageIssues().join(' ');
    document.querySelector('#favorites-currency').hidden=!order.value.startsWith('precio');
    document.querySelectorAll('[data-fav-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.favView===view)));
    grid.innerHTML=rows.map(({id,vehicle:v})=>{
      if(!v||v.oculto||(!publicVehicle(v)&&normalize(v.estado)!=='vendido'))return `<article class="unavailable-card"><span class="eyebrow">REFERENCIA GUARDADA</span><h3>Esta publicación ya no está disponible.</h3><p>No se muestra información comercial de esta unidad.</p><button class="button black" data-key="pm-favorites" data-id="${id}">Eliminar referencia</button></article>`;
      if(!publicVehicle(v)){
        const suggestions=similarVehicles(data,v,3).filter(v=>v.estado==='Disponible');
        return `<article class="unavailable-card"><span class="eyebrow">${normalize(v.estado)==='vendido'?'VENDIDO':'NO DISPONIBLE'}</span><h3>${esc(v.marca+' '+v.modelo)}</h3><p>Esta unidad ya no está disponible para una operación.</p><button class="button black" data-key="pm-favorites" data-id="${id}">Eliminar de favoritos</button>${suggestions.length?`<p>Otras unidades disponibles:</p><ul>${suggestions.map(v=>`<li><a href="detalle-vehiculo.html?id=${v.id}">${esc(v.marca+' '+v.modelo)} ↗</a></li>`).join('')}</ul>`:'<a class="text-link" href="vehiculos.html">Explorar otras unidades ↗</a>'}</article>`;
      }
      return card(v).replace('<span class="card-demo">',`<button class="favorite-consult" data-consult="información" data-consult-id="${v.id}">Consultar esta unidad ↗</button>${v.estado==='Reservado'?'<p class="favorite-reserved">Reservado: consultá su situación. No se presenta como disponible.</p>':''}<span class="card-demo">`);
    }).join('');
    if(!rows.length)grid.innerHTML=`<div class="saved-empty">${icon('heart')}<h2>${ids.length?'No encontramos coincidencias.':'Todavía no tenés vehículos favoritos'}</h2><p>${ids.length?'Probá con otra marca, modelo o versión.':'Usá el corazón en las tarjetas para guardar las unidades que te interesan y volver a verlas cuando quieras.'}</p>${ids.length?'<button class="button black" id="reset-favorites-query">Limpiar búsqueda</button>':'<a class="button" href="vehiculos.html">Explorar vehículos ↗</a>'}</div>`;
    const clearQuery=document.querySelector('#reset-favorites-query');if(clearQuery)clearQuery.onclick=()=>{query.value='';render();query.focus();};
    const rec=document.querySelector('#favorites-recommendations');rec.hidden=!!ids.length;
    if(!ids.length)rec.querySelector('.vehicle-grid').innerHTML=data.filter(publicVehicle).filter(v=>v.estado==='Disponible').slice(0,3).map(card).join('');
    // El mismo botón del catálogo adquiere una etiqueta explícita para eliminar.
    grid.querySelectorAll('[data-key="pm-favorites"]').forEach(b=>b.setAttribute('aria-label','Eliminar de favoritos'));
    sync();if(compareFocus)grid.querySelector(`[data-key="pm-compare"][data-id="${compareFocus}"]`)?.focus({preventScroll:true});
    else if(restore){const count=document.querySelector('#favorites-count');count.tabIndex=-1;count.focus({preventScroll:true});}
  }
  query.oninput=render;order.onchange=render;
  document.querySelectorAll('[data-fav-view]').forEach(b=>b.onclick=()=>{view=b.dataset.favView;try{localStorage.setItem('pm-favorites-view',view);}catch{toast('La vista se aplicó, pero no se pudo guardar.');}render();});
  document.querySelector('#clear-favorites').onclick=async()=>{
    if(await confirmAction('¿Eliminar todos tus favoritos?','Se quitarán las referencias guardadas en este navegador. La selección del comparador se conservará.','Eliminar todos')){
      if(!commit('pm-favorites',[])){toast('No pudimos guardar el cambio.');render();return;}toast('Favoritos eliminados.');grid.querySelector('.saved-empty .button')?.focus();
    }
  };
  document.addEventListener('selectionchange',render);document.addEventListener('storageproblem',render);
  async function load(){
    try{data=await getVehicles();loaded=true;render();}
    catch{grid.setAttribute('aria-busy','false');document.querySelector('#favorites-count').textContent='Favoritos temporalmente no disponibles';grid.innerHTML='<div class="saved-empty"><h2>No pudimos cargar las unidades.</h2><p>Tus referencias guardadas se conservan. Revisá la conexión y volvé a intentar.</p><button id="retry-favorites" class="button">Reintentar</button></div>';document.querySelector('#retry-favorites').onclick=load;}
  }
  setupConsultations(trigger=>{const id=Number(trigger?.dataset.consultId);return data.find(v=>v.id===id&&publicVehicle(v));});
  await load();
}
