import { getVehicles, card, sync, escapeHTML as esc } from './vehiculos.js';
import { icon, toast } from './ui.js';
import { category, condition, hasPrice } from './catalogo-modelo.js';
import { resolveVehicle, reference, vehicleName, priceText, similarVehicles, technicalGroups, equipmentGroups, serviceURL } from './detalle-modelo.js';
import { setupGallery } from './galeria.js';
import { setupConsultations } from './consulta.js';

const featureIcons = {
  anio:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18"/>',
  kilometraje:'<path d="M4 18a9 9 0 1 1 16 0M12 12l5-5M5 18h14"/>',
  combustible:'<path d="M4 21V4h10v17M4 11h10m0 3h3v4a2 2 0 0 0 4 0V8l-3-3M2 21h14"/>',
  transmision:'<path d="M6 3v18M18 3v9H6m6-9v18"/><circle cx="6" cy="3" r="2"/><circle cx="18" cy="3" r="2"/>',
  motor:'<path d="M4 9h4V6h9l3 4v9H7l-3-4H2V9zm7-6h4m-2 0v3m9 5v5"/>',
  traccion:'<circle cx="5" cy="5" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="M8 5h8M8 19h8M12 5v14"/>',
  carroceria:'<path d="M3 17v-6l3-6h12l3 6v6H3zm0-6h18M5 17v3m14-3v3M6 14h1m10 0h1"/>',
  color:'<path d="M12 3S4 11 4 15a8 8 0 0 0 16 0c0-4-8-12-8-12z"/>',
  puertas:'<path d="M5 21V5l13-2v18H5zm0-10h13m-4 4h2"/>',
  condicion:'<path d="m4 12 5 5L20 6"/>'
};
const featureIcon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${featureIcons[name]}</svg>`;
function returnToCatalog() {
  try {
    const stored = sessionStorage.getItem('pm-catalog-return');
    if (stored) {
      const url = new URL(stored, location.href);
      if (url.origin === location.origin && url.pathname === new URL('vehiculos.html',location.href).pathname) return 'vehiculos.html' + url.search;
    }
  } catch { /* La navegación no depende del almacenamiento. */ }
  return 'vehiculos.html';
}
function metadata(v) {
  const name = vehicleName(v);
  document.title = `${name} | Patagonia Motors`;
  const description = `${name}. ${priceText(v)}. ${v.estado}. Ficha de demostración con datos ficticios en Patagonia Motors.`;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = description;
  const canonical = new URL('detalle-vehiculo.html',location.href); canonical.searchParams.set('id',v.id);
  let link=document.querySelector('link[rel="canonical"]');if(!link){link=document.createElement('link');link.rel='canonical';document.head.append(link);}link.href=canonical.href;
}
const selection = v => `<button class="detail-action" data-key="pm-favorites" data-id="${v.id}" aria-label="Guardar ${esc(vehicleName(v))} en favoritos" aria-pressed="false">${icon('heart')}<span>Favoritos</span></button><button class="detail-action" data-key="pm-compare" data-id="${v.id}" aria-label="Comparar ${esc(vehicleName(v))}" aria-pressed="false">${icon('compare')}<span>Comparar</span></button><button class="detail-action" data-share><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2"/></svg><span>Compartir</span></button>`;
const sectionTitle = (label,title) => `<span class="eyebrow">${label}</span><h2>${title}</h2>`;

export async function detail() {
  const root=document.querySelector('#vehicle-detail');
  if(!root)return;
  const back=returnToCatalog();
  document.querySelector('.dropdown-toggle').setAttribute('aria-current','page');
  function state(title,message,retry=false) {
    root.setAttribute('aria-busy','false');
    document.title=title+' | Patagonia Motors';
    root.innerHTML=`<section class="container detail-state"><span class="eyebrow">PATAGONIA MOTORS · DEMOSTRACIÓN</span><h1>${title}</h1><p>${message}</p><div class="actions"><a class="button" href="${esc(back)}">Volver al catálogo ↗</a>${retry?'<button class="button black" id="retry-detail">Reintentar</button>':''}</div></section>`;
    if(retry)root.querySelector('#retry-detail').onclick=load;
  }
  async function load() {
    root.setAttribute('aria-busy','true');
    try {
      const data=await getVehicles(),result=resolveVehicle(data,location.search);
      if(result.status==='invalid'){state('El enlace no es válido.','Elegí una unidad desde el catálogo para ver su ficha.');return;}
      if(result.status==='missing'){state('No encontramos ese vehículo.','La unidad solicitada no figura en el catálogo de demostración.');return;}
      if(result.status==='hidden'){state('Esta publicación no está disponible.','Podés explorar otras unidades del catálogo.');return;}
      if(result.status==='sold'){
        state('Este vehículo ya fue vendido.','Esta publicación dejó de estar disponible. Explorá otras unidades de demostración.');
        const suggestions=similarVehicles(data,result.vehicle);
        if(suggestions.length)root.insertAdjacentHTML('beforeend',`<section class="container detail-related">${sectionTitle('OTROS CAMINOS POSIBLES','Descubrí otras unidades.')}<div class="vehicle-grid">${suggestions.map(card).join('')}</div></section>`);
        sync();return;
      }
      render(result.vehicle,data);root.setAttribute('aria-busy','false');
    } catch { state('No pudimos cargar la ficha.','Revisá la conexión y que el servidor HTTP local esté iniciado. Podés volver a intentarlo.',true); }
  }
  function render(v,data) {
    metadata(v);
    const name=vehicleName(v),ref=reference(v),price=priceText(v),reserved=v.estado==='Reservado';
    const specs=[['anio','Año',v.anio],['kilometraje','Kilometraje',Number.isFinite(v.kilometraje)?v.kilometraje.toLocaleString('es-AR')+' km':null],['combustible','Combustible',v.combustible],['transmision','Transmisión',v.transmision],['motor','Motor',v.motor],['traccion','Tracción',v.traccion],['carroceria','Carrocería',category(v)],['color','Color',v.color],['puertas','Puertas',v.puertas],['condicion','Condición',condition(v)]];
    const equipment=equipmentGroups(v),similar=similarVehicles(data,v);
    const history=[['estadoGeneral','Estado general'],['estadoExterior','Exterior'],['estadoInterior','Interior'],['estadoNeumaticos','Neumáticos'],['historialMantenimiento','Mantenimiento'],['inspeccionTecnica','Inspección técnica'],['documentacionDisponible','Documentación disponible'],['observacionesComerciales','Observaciones comerciales']];
    const finance=serviceURL('financiacion',v),trade=serviceURL('permutas',v);
    const previous=hasPrice(v)&&Number.isFinite(v.precioAnterior)&&v.precioAnterior>v.precio;
    root.innerHTML=`<div class="detail-heading container"><nav class="breadcrumb" aria-label="Ruta de navegación"><a href="index.html">Inicio</a><span>/</span><a href="${esc(back)}">Vehículos</a><span>/</span><a href="vehiculos.html?marca=${encodeURIComponent(v.marca)}">${esc(v.marca)}</a><span>/</span><span aria-current="page">${esc(v.modelo+' '+v.version)}</span></nav><a class="back-link" href="${esc(back)}">← Volver al catálogo</a><div class="detail-title-row"><div><span class="eyebrow">${esc(ref)} · ${esc(v.anio)} · ${esc(condition(v))}</span><h1>${esc(v.marca)} ${esc(v.modelo)}</h1><p>${esc(v.version)}</p></div><div class="detail-selection">${selection(v)}</div></div></div>
      <section class="detail-primary container" aria-label="Presentación del vehículo"><div id="vehicle-gallery" aria-label="Galería del vehículo"></div><aside class="detail-commercial"><div class="detail-labels"><span class="availability ${reserved?'reserved':''}">${esc(v.estado)}</span>${v.destacado?'<span>Destacado</span>':''}${v.oportunidad?'<span>Oportunidad</span>':''}${v.nuevoIngreso?'<span>Nuevo ingreso</span>':''}</div><span class="eyebrow">TU PRÓXIMO CAMINO</span><h2>${esc(v.marca+' '+v.modelo)}</h2><p class="commercial-version">${esc(v.version)} · ${esc(v.anio)}</p>${previous?`<del class="previous-price">${esc(v.moneda)} ${v.precioAnterior.toLocaleString('es-AR')}</del><span class="discount">−${Math.round((1-v.precio/v.precioAnterior)*100)}%</span>`:''}<div class="detail-price">${esc(price)}</div><p class="detail-price-note">Precio y unidad ficticios · demostración comercial</p><div class="commercial-summary"><span>${esc(Number(v.kilometraje).toLocaleString('es-AR'))} km</span><span>${esc(v.combustible)}</span><span>${esc(v.transmision)}</span></div>${reserved?'<p class="reserved-note">Esta unidad figura como reservada. Podés consultar su situación; no se presenta como disponible.</p>':''}<div class="commercial-actions"><button class="button" data-whatsapp>Consultar por WhatsApp ↗</button><button class="button black" data-consult="información">Solicitar información ↗</button><div><button data-consult="visita">Coordinar una visita</button><a href="${esc(finance)}">Consultar financiación</a><a href="${esc(trade)}">Ofrecer mi vehículo en permuta</a></div></div><p class="commercial-footnote">${esc(ref)}${v.fechaIngreso&&Number.isFinite(Date.parse(v.fechaIngreso))?' · Ingreso '+esc(new Date(v.fechaIngreso+'T12:00:00').toLocaleDateString('es-AR')):''}<br>Puerto San Julián · Santa Cruz</p></aside></section>
      <nav class="detail-section-nav" aria-label="Secciones de la ficha"><div class="container">${[['descripcion','Descripción'],['caracteristicas','Características técnicas'],['equipamiento','Equipamiento'],['estado','Estado del vehículo'],['financiacion','Financiación'],['permutas','Permutas'],['similares','Similares']].map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')}</div></nav>
      <div class="container detail-content"><section id="descripcion" class="detail-section">${sectionTitle('CADA DETALLE CUENTA','Conocé esta unidad.')}<p class="vehicle-description">${esc(v.descripcion||'Descripción a consultar.')}</p><div class="feature-grid">${specs.map(([key,label,value])=>`<div class="feature">${featureIcon(key)}<span>${label}<strong>${esc(value??'A consultar')}</strong></span></div>`).join('')}</div></section>
      <section id="caracteristicas" class="detail-section">${sectionTitle('INFORMACIÓN PARA ELEGIR','Ficha técnica.')}<p class="detail-intro">Datos del catálogo de demostración. Los campos sin información se omiten.</p><div class="technical-groups">${technicalGroups(v).map(([label,rows])=>`<article><h3>${label}</h3><dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></article>`).join('')}</div></section>
      <section id="equipamiento" class="detail-section">${sectionTitle('LO QUE INCLUYE ESTA UNIDAD','Equipamiento.')}<div class="equipment-groups">${equipment.length?equipment.map(([label,items])=>`<article><h3>${label}</h3><ul>${items.map(item=>`<li><span aria-hidden="true">✓</span>${esc(item)}</li>`).join('')}</ul></article>`).join(''):'<p>Equipamiento a consultar.</p>'}</div></section>
      <section id="estado" class="detail-section">${sectionTitle('HABLEMOS CON INFORMACIÓN CLARA','Estado e historial.')}<p class="detail-intro">No hay inspecciones, certificados ni garantías confirmadas en esta demostración.</p><dl class="history-grid">${history.map(([key,label])=>`<div><dt>${label}</dt><dd>${esc(typeof v[key]==='string'&&v[key].trim()?v[key]:'Información a consultar')}</dd></div>`).join('')}</dl></section>
      <section id="financiacion" class="detail-section service-block finance-detail"><div>${sectionTitle('EVALUÁ TU PRÓXIMO PASO','Opciones para conversar.')}<p>Precio de demostración: <strong>${esc(price)}</strong>.</p><p>Podés consultar por un anticipo y por alternativas de pago. Las condiciones requieren asesoramiento y evaluación comercial. Esta demo permite simular cuotas ilustrativas; no ofrece créditos.</p></div><div class="service-actions"><a class="button" href="${esc(finance)}">Simular financiación ↗</a><button class="button outline" data-consult="financiación">Solicitar asesoramiento</button></div></section>
      <section id="permutas" class="detail-section service-block trade-detail"><div>${sectionTitle('TU AUTO PUEDE SER EL COMIENZO','Un cambio que empieza con el tuyo.')}<p>Conocé cómo sería entregar tu vehículo en parte de pago. Su aceptación y valor requerirán una evaluación; no se realiza una tasación en esta demostración.</p></div><div class="service-actions"><a class="button black" href="${esc(trade)}">Ofrecer mi vehículo ↗</a><button class="text-link" data-consult="permuta">Consultar por esta unidad</button></div></section>
      <section id="similares" class="detail-section detail-related">${sectionTitle('OTROS CAMINOS POSIBLES','También te pueden interesar.')}<p class="detail-intro">Selección por carrocería, marca y características. Los precios se consideran únicamente dentro de la misma moneda.</p><div class="vehicle-grid">${similar.length?similar.map(card).join(''):'<p>Por ahora no hay otras unidades similares publicadas.</p>'}</div><div class="center"><a class="button black" href="vehiculos.html">Ver todos los vehículos ↗</a></div></section></div>`;
    setupGallery(root.querySelector('#vehicle-gallery'),v);setupConsultations(v);setupShare(v);sync();
    const mobile=document.querySelector('#mobile-vehicle-actions');
    mobile.innerHTML=`<div><span>Precio de demostración</span><strong>${esc(price)}</strong></div><button class="button" data-consult="información">Consultar</button><button class="mobile-whatsapp" data-whatsapp aria-label="Vista previa de consulta por WhatsApp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z"/><path d="M8 7c0 5 2 7 7 8l2-2-3-2-1 1-2-2 1-1-2-3z"/></svg></button>`;
    mobile.hidden=false;
    new ResizeObserver(()=>document.body.style.setProperty('--detail-mobile-height',mobile.getBoundingClientRect().height+'px')).observe(mobile);
    const header=document.querySelector('.site-header');
    new ResizeObserver(()=>document.body.style.setProperty('--main-nav-height',header.getBoundingClientRect().height+'px')).observe(header);
    const links=[...root.querySelectorAll('.detail-section-nav a')];
    if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){links.forEach(link=>{if(link.hash==='#'+entry.target.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}},{rootMargin:'-15% 0px -60% 0px'});root.querySelectorAll('.detail-section').forEach(section=>observer.observe(section));}
  }
  await load();
}
function setupShare(v) {
  const dialog=document.querySelector('#share-dialog');
  const url=new URL('detalle-vehiculo.html',location.href);url.searchParams.set('id',v.id);
  document.querySelectorAll('[data-share]').forEach(button=>button.onclick=async()=>{
    if(navigator.share){try{await navigator.share({title:vehicleName(v)+' | Patagonia Motors',text:'Vehículo de demostración: '+vehicleName(v),url:url.href});toast('Publicación compartida.');return;}catch(error){if(error.name==='AbortError')return;}}
    try{await navigator.clipboard.writeText(url.href);toast('Enlace del vehículo copiado.');}
    catch{dialog.querySelector('#share-url').value=url.href;dialog.showModal();document.body.classList.add('detail-modal-open');dialog.querySelector('#share-url').focus();dialog.querySelector('#share-url').select();}
  });
  dialog.querySelector('#close-share').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();}});
  dialog.addEventListener('close',()=>document.body.classList.remove('detail-modal-open'));
}
