import { getVehicles, escapeHTML as esc, sync } from './vehiculos.js';
import { read, commit } from './favoritos.js';
import { publicVehicle } from './catalogo-modelo.js';
import { toast } from './ui.js';

export async function setupComparisonTray(){
  if(document.body.matches('.compare-page,.detail-page')||document.body.dataset.prefix)return;
  if(document.querySelector('#comparison-tray'))return;
  let data;
  try{data=await getVehicles();}catch{document.addEventListener('selectionchange',()=>setupComparisonTray(),{once:true});return;}
  const tray=document.createElement('section');tray.id='comparison-tray';tray.className='comparison-tray';tray.setAttribute('aria-label','Selección para comparar');tray.hidden=true;
  tray.innerHTML='<div class="container"><div class="tray-title"><strong id="comparison-count"></strong><button id="collapse-comparison" aria-expanded="true" aria-controls="comparison-items">Contraer</button><button id="clear-comparison">Limpiar selección</button></div><div id="comparison-items"></div><a class="button" href="comparador.html">Comparar vehículos ↗</a></div>';
  document.body.append(tray);
  new ResizeObserver(()=>document.body.style.setProperty('--tray-height',tray.getBoundingClientRect().height+'px')).observe(tray);
  function render(){
    const focused=document.activeElement?.closest('#comparison-items'),ids=read('pm-compare');
    tray.hidden=!ids.length;document.body.classList.toggle('has-comparison',!!ids.length);
    tray.querySelector('#comparison-count').textContent=ids.length+'/3 para comparar';
    tray.querySelector('#comparison-items').innerHTML=ids.map(id=>{
      const v=data.find(v=>v.id===id&&publicVehicle(v));
      const photo=v?(typeof v.galeria[0]==='string'?v.galeria[0]:v.galeria[0]?.src):null;
      return `<div class="comparison-item">${v?`<img src="${esc(photo||'')}" alt="Fotografía de referencia del modelo" width="64" height="42"><span>${esc(v.marca)}<strong>${esc(v.modelo)}</strong></span>`:'<span>Publicación no disponible</span>'}<button class="icon-button" data-key="pm-compare" data-id="${id}" aria-label="Quitar ${esc(v?v.marca+' '+v.modelo:'referencia no disponible')} de comparación">×</button></div>`;
    }).join('');
    if(focused)(ids.length?tray.querySelector('#comparison-items button'):document.querySelector('main a,main button')).focus({preventScroll:true});
  }
  tray.querySelector('#collapse-comparison').onclick=e=>{const collapsed=tray.classList.toggle('is-collapsed');e.target.setAttribute('aria-expanded',String(!collapsed));e.target.textContent=collapsed?'Expandir':'Contraer';};
  tray.querySelector('#clear-comparison').onclick=()=>{if(!commit('pm-compare',[])){toast('No se pudo guardar el cambio.');return;}sync();toast('Selección de comparación eliminada.');};
  document.addEventListener('selectionchange',render);render();
}
