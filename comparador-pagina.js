import { getVehicles, escapeHTML as esc, sync } from './vehiculos.js';
import { read, commit, storageIssues } from './favoritos.js';
import { sharedIds, comparisonGroups, equivalent, highlightedIndices } from './seleccion-modelo.js';
import { normalize, publicVehicle, category } from './catalogo-modelo.js';
import { priceText, vehicleName } from './detalle-modelo.js';
import { setupConsultations } from './consulta.js';
import { confirmAction, accessibleDialog, openDialog, shareURL } from './dialogos.js';
import { icon, toast } from './ui.js';

export async function comparisonPage(){
  const content=document.querySelector('#compare-content');if(!content)return;
  for(const id of ['add-compare','clear-compare','share-compare','print-compare','consult-comparison'])document.querySelector('#'+id).disabled=true;
  let data=[],loaded=false,preview=false,previewIds=[],replaceId=null;
  const collapsed=new Set();
  const picker=document.querySelector('#vehicle-picker');accessibleDialog(picker);
  picker.addEventListener('close',()=>document.querySelector('#add-compare').focus({preventScroll:true}));
  const selectedIds=()=>preview?previewIds:read('pm-compare');
  const selected=()=>selectedIds().map(id=>data.find(v=>v.id===id&&publicVehicle(v))).filter(Boolean);
  function change(ids){
    if(preview){previewIds=ids;const url=new URL(location.href);url.searchParams.set('ids',ids.join(','));history.replaceState(null,'',url);render();return true;}
    if(!commit('pm-compare',ids)){toast('No se pudo guardar la comparación.');render();return false;}
    return true;
  }
  function column(v){
    const photo=(typeof v.galeria[0]==='string'?v.galeria[0]:v.galeria[0]?.src)||'';
    return `<th scope="col" class="compare-vehicle"><img src="${esc(photo)}" alt="Fotografía de referencia del modelo" width="260" height="150"><span class="eyebrow">${esc(v.marca)} · ${v.anio}</span><h2>${esc(v.modelo)}</h2><p>${esc(v.version)}</p><strong>${esc(priceText(v))}</strong><span class="compare-status ${v.estado==='Reservado'?'reserved':''}">${esc(v.estado)}</span><div class="column-links"><a href="detalle-vehiculo.html?id=${v.id}">Ver detalles ↗</a><button data-consult="información" data-consult-id="${v.id}">Consultar ↗</button></div><div class="column-buttons"><button class="icon-button" data-key="pm-favorites" data-id="${v.id}" aria-label="Guardar ${esc(v.marca+' '+v.modelo)} en favoritos" aria-pressed="false">${icon('heart')}</button><button data-remove-compare="${v.id}" class="icon-button" aria-label="Quitar ${esc(v.marca+' '+v.modelo)} de comparación">×</button><button data-replace-compare="${v.id}" class="replace-button">Reemplazar</button></div></th>`;
  }
  function formatted(row,value,v){
    if(row.key==='precio')return priceText(v);
    if(row.key==='kilometraje'&&typeof value==='number')return value.toLocaleString('es-AR')+' km';
    return String(value);
  }
  function render(){
    if(!loaded)return;
    const vehicles=selected(),ids=selectedIds();
    const previousFocus=document.activeElement;
    const focusId=previousFocus?.dataset?.removeCompare||previousFocus?.dataset?.replaceCompare;
    const favoriteFocus=previousFocus?.dataset?.key==='pm-favorites'?Number(previousFocus.dataset.id):null;
    const wrapper=content.querySelector('.comparison-scroll'),scrollLeft=wrapper?.scrollLeft||0,scrollTop=wrapper?.scrollTop||0;
    document.querySelector('#compare-count').textContent=`${vehicles.length}/3 vehículos seleccionados`;
    document.querySelector('#add-compare').disabled=false;
    document.querySelector('#compare-storage').textContent=storageIssues().join(' ')||(ids.length!==vehicles.length?'Hay referencias retiradas o inexistentes en tu selección. Podés quitarlas desde la barra siguiente.':'');
    document.querySelector('#clear-compare').disabled=!ids.length;
    document.querySelector('#consult-comparison').disabled=!vehicles.length;
    document.querySelector('#share-compare').disabled=!vehicles.length;
    document.querySelector('#print-compare').disabled=!vehicles.length;
    document.querySelector('#shared-notice').hidden=!preview;
    document.querySelector('#print-date').textContent='Generado el '+new Date().toLocaleDateString('es-AR');
    content.setAttribute('aria-busy','false');
    const unavailable=ids.filter(id=>!vehicles.some(v=>v.id===id));
    const unavailableHTML=unavailable.map(id=>`<div class="unavailable-reference">Publicación no disponible <button data-remove-compare="${id}">Quitar referencia guardada ×</button></div>`).join('');
    if(!vehicles.length){content.innerHTML=unavailableHTML+'<div class="saved-empty">'+icon('compare')+'<h2>Tu próximo cambio merece una buena comparación.</h2><p>Elegí dos o tres unidades y revisá sus características lado a lado.</p><button class="button" data-open-picker>Agregar vehículo +</button><a href="vehiculos.html" class="text-link">Explorar el catálogo ↗</a></div>';return;}
    const differences=document.querySelector('#only-differences').checked,highlights=document.querySelector('#highlight-values').checked;
    let visibleRows=0;
    const groups=comparisonGroups(vehicles).map(([name,rows],index)=>{
      const filtered=rows.filter(row=>!differences||!equivalent(row.key==='precio'?row.values.map((value,i)=>vehicles[i].moneda+':'+value):row.values));
      if(!filtered.length)return '';
      visibleRows+=filtered.length;
      const closed=collapsed.has(name);
      return `<tbody><tr class="comparison-group"><th colspan="${vehicles.length+1}"><button data-group="${esc(name)}" aria-expanded="${!closed}" aria-controls="comparison-group-${index}">${name}<span aria-hidden="true">${closed?'+':'−'}</span></button></th></tr></tbody><tbody id="comparison-group-${index}" ${closed?'hidden':''}>${filtered.map(row=>{
        const best=highlights?highlightedIndices(row,vehicles):[];
        return `<tr><th scope="row">${esc(row.label)}</th>${row.values.map((value,i)=>`<td class="${best.includes(i)?'objective-value':''} ${value==='A consultar'?'unknown-value':''}">${esc(formatted(row,value,vehicles[i]))}${best.includes(i)?'<span class="objective-label">Valor destacado</span>':''}</td>`).join('')}</tr>`;
      }).join('')}</tbody>`;
    }).join('');
    content.innerHTML=unavailableHTML+(vehicles.length===1?'<div class="single-comparison"><strong>Ya tenés una opción.</strong> Agregá otra unidad para comparar diferencias. <button data-open-picker>Elegir otra ↗</button></div>':'')+(!visibleRows?'<p class="no-differences" role="status">No hay diferencias en los datos disponibles. Podés desactivar el filtro para ver toda la ficha.</p>':'')+`<div class="comparison-scroll" role="region" aria-label="Tabla comparativa, desplazable horizontal y verticalmente" tabindex="0"><table class="comparison-table" style="--vehicle-columns:${vehicles.length}"><caption>Comparación de vehículos · datos ficticios de demostración</caption><colgroup><col class="feature-column">${vehicles.map(()=>'<col class="vehicle-column">').join('')}</colgroup><thead><tr><th scope="col" class="comparison-corner"><span>Encontrá lo que<br>va con vos.</span><small>Información del catálogo de demostración</small></th>${vehicles.map(column).join('')}</tr></thead>${groups}</table></div>`;
    sync();
    const next=content.querySelector('.comparison-scroll');next.scrollLeft=scrollLeft;next.scrollTop=scrollTop;
    if(focusId&&!previousFocus.isConnected)document.querySelector('#add-compare').focus({preventScroll:true});
    if(favoriteFocus)content.querySelector(`[data-key="pm-favorites"][data-id="${favoriteFocus}"]`)?.focus({preventScroll:true});
  }
  function pickerResults(){
    const terms=normalize(document.querySelector('#picker-query').value).split(/\s+/).filter(Boolean),brand=document.querySelector('#picker-brand').value,cat=document.querySelector('#picker-category').value;
    const available=data.filter(publicVehicle).filter(v=>!selectedIds().includes(v.id)).filter(v=>(!brand||v.marca===brand)&&(!cat||category(v)===cat)&&terms.every(t=>normalize(vehicleName(v)).includes(t)));
    document.querySelector('#picker-count').textContent=available.length+' unidades para elegir';
    document.querySelector('#picker-results').innerHTML=available.length?available.map(v=>`<article class="picker-item"><img src="${esc((typeof v.galeria[0]==='string'?v.galeria[0]:v.galeria[0]?.src)||'')}" alt="Fotografía de referencia del modelo" loading="lazy" width="110" height="70"><div><h3>${esc(v.marca+' '+v.modelo)}</h3><p>${v.anio} · ${esc(v.estado)}</p><strong>${esc(priceText(v))}</strong></div><button class="button black" data-pick="${v.id}">${replaceId?'Reemplazar por este':'Seleccionar'}</button></article>`).join(''):'<p>No hay unidades que coincidan. Probá otros filtros.</p>';
  }
  function openPicker(id=null){
    if(!loaded)return;
    if(!id&&selectedIds().length>=3){toast('El límite es de tres vehículos. Quitá o reemplazá una unidad antes de agregar otra.');return;}
    replaceId=id;document.querySelector('#picker-title').textContent=id?'Reemplazá esta unidad':'Elegí tu próximo vehículo';
    document.querySelector('#picker-query').value='';document.querySelector('#picker-brand').value='';document.querySelector('#picker-category').value='';pickerResults();openDialog(picker);document.querySelector('#picker-query').focus();
  }
  document.querySelector('#add-compare').onclick=()=>openPicker();
  document.querySelector('#close-picker').onclick=()=>picker.close();
  document.querySelector('#picker-query').oninput=pickerResults;document.querySelector('#picker-brand').onchange=pickerResults;document.querySelector('#picker-category').onchange=pickerResults;
  document.addEventListener('click',event=>{
    const remove=event.target.closest('[data-remove-compare]'),replace=event.target.closest('[data-replace-compare]'),pick=event.target.closest('[data-pick]'),group=event.target.closest('[data-group]');
    if(event.target.closest('[data-open-picker]'))openPicker();
    if(remove){if(change(selectedIds().filter(id=>id!==Number(remove.dataset.removeCompare))))toast('Vehículo quitado de la comparación.');}
    if(replace)openPicker(Number(replace.dataset.replaceCompare));
    if(pick){
      const id=Number(pick.dataset.pick),ids=selectedIds();
      if(ids.includes(id))return;
      let next;
      if(replaceId){if(!ids.includes(replaceId)){toast('La selección cambió. Cerrá el selector y volvé a elegir una unidad para reemplazar.');return;}next=ids.map(current=>current===replaceId?id:current);}
      else{if(ids.length>=3){toast('El límite es de tres vehículos. Quitá uno antes de agregar otro.');return;}next=[...ids,id];}
      if(change(next)){picker.close();document.querySelector('#add-compare').focus();toast(replaceId?'Vehículo reemplazado.':'Vehículo agregado a la comparación.');}
    }
    if(group){const name=group.dataset.group;collapsed.has(name)?collapsed.delete(name):collapsed.add(name);render();content.querySelectorAll('[data-group]').forEach(b=>{if(b.dataset.group===name)b.focus({preventScroll:true});});}
  });
  document.querySelector('#only-differences').onchange=render;document.querySelector('#highlight-values').onchange=render;
  document.querySelector('#clear-compare').onclick=async()=>{if(await confirmAction('¿Limpiar la comparación?',preview?'Se vaciará esta vista compartida. Tu selección personal se conservará.':'Se quitarán las unidades de tu selección de comparación.','Limpiar comparación')){change([]);document.querySelector('#add-compare').focus();}};
  document.querySelector('#save-shared').onclick=async()=>{
    if(await confirmAction('¿Guardar esta selección?','Esta acción reemplazará tu selección personal de comparación en este navegador.','Guardar selección')){
      if(!commit('pm-compare',selected().map(v=>v.id))){toast('No se pudo guardar esta selección.');render();return;}
      preview=false;history.replaceState(null,'',location.pathname);render();document.querySelector('#add-compare').focus();toast('Selección guardada en este navegador.');
    }
  };
  document.querySelector('#share-compare').onclick=()=>{const url=new URL('comparador.html',location.href);url.searchParams.set('ids',selected().map(v=>v.id).join(','));shareURL({title:'Comparación | Patagonia Motors',text:'Comparación de vehículos de demostración',url:url.href});};
  document.querySelector('#print-compare').onclick=()=>window.print();
  let printDifferenceState=false;
  window.addEventListener('beforeprint',()=>{printDifferenceState=document.querySelector('#only-differences').checked;document.querySelector('#only-differences').checked=false;render();});
  window.addEventListener('afterprint',()=>{document.querySelector('#only-differences').checked=printDifferenceState;render();});
  document.addEventListener('selectionchange',()=>{render();if(picker.open)pickerResults();});document.addEventListener('storageproblem',render);
  setupConsultations(trigger=>{const id=Number(trigger?.dataset.consultId);return id?selected().find(v=>v.id===id):selected();});
  async function load(){
    try{
      data=await getVehicles();const shared=sharedIds(location.search,data);preview=!!shared;previewIds=shared?.ids||[];
      if(shared?.invalid)document.querySelector('#shared-warning').textContent='El enlace tenía referencias inválidas, repetidas, retiradas o excedía tres unidades. Se muestran únicamente las válidas.';
      for(const[key,values]of [['picker-brand',[...new Set(data.filter(publicVehicle).map(v=>v.marca))]],['picker-category',[...new Set(data.filter(publicVehicle).map(category))]]])for(const value of values.sort())document.querySelector('#'+key).add(new Option(value,value));
      loaded=true;render();
    }catch{content.setAttribute('aria-busy','false');document.querySelector('#compare-count').textContent='Comparación temporalmente no disponible';content.innerHTML='<div class="saved-empty"><h2>No pudimos cargar los vehículos.</h2><p>Las referencias guardadas se conservan.</p><button id="retry-comparison" class="button">Reintentar</button></div>';document.querySelector('#retry-comparison').onclick=load;}
  }
  await load();
}
