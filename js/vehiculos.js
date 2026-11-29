import {offerDetails} from './institucional-modelo.js';
﻿import { icon, toast } from './ui.js';
import { read, commit, storageIssues } from './favoritos.js';
import { MAX_COMPARACION } from './comparador.js';
import { hasPrice, publicVehicle } from './catalogo-modelo.js';
let vehicles, pending;
export async function getVehicles() {
  if (vehicles) return vehicles;
  if (pending) return pending;
  pending = loadVehicles();
  try { return await pending; } finally { pending = null; }
}
async function loadVehicles() {
  const response = await fetch((document.body.dataset.prefix || '') + 'data/vehiculos.json');
  if (!response.ok) throw Error('JSON no disponible');
  const data = await response.json();
  if (!Array.isArray(data) || data.some(v => !Number.isInteger(v.id) || !v.marca || !v.modelo || !Array.isArray(v.galeria))) throw Error('Formato de vehículos inválido');
  vehicles = data;
  return vehicles;
}
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const esc = escapeHTML;
export function card(v, {commercial=false}={}) {
  const name = esc(v.marca + ' ' + v.modelo);
  const badges = [v.nuevoIngreso ?? (v.id <= 6) ? 'Nuevo ingreso' : '', v.destacado ? 'Destacado' : '', v.oportunidad ? 'Oportunidad' : ''].filter(Boolean);
  const photo = (typeof v.galeria[0] === 'string' ? v.galeria[0] : v.galeria[0]?.src) || '';
  const offer = offerDetails(v);
  const price = hasPrice(v) ? `<small>${esc(v.moneda)}</small> ${v.precio.toLocaleString('es-AR')}` : 'Precio a consultar';
  return `<article class="vehicle-card" data-vehicle-id="${Number(v.id)}">
    <div class="car-photo"><img src="${esc(photo)}" alt="Fotografía de referencia de ${name}" loading="lazy" width="660" height="400"><div class="car-badges">${badges.map(b => `<span class="car-badge">${b}</span>`).join('')}</div><span class="photo-count">${v.galeria.length} ${v.galeria.length === 1 ? 'imagen' : 'imágenes'} · referencia</span>
    <div class="car-buttons"><button data-key="pm-favorites" data-id="${Number(v.id)}" aria-label="Guardar ${name} en favoritos" aria-pressed="false">${icon('heart')}</button><button data-key="pm-compare" data-id="${Number(v.id)}" aria-label="Comparar ${name}" aria-pressed="false">${icon('compare')}</button></div></div>
    <div class="car-body"><div class="car-info"><span class="car-make">${esc(v.marca)}</span><h3>${esc(v.modelo)}</h3><p class="version">${esc(v.version)}</p><div class="specs"><span>${Number(v.anio)}</span><span>· ${Number(v.kilometraje).toLocaleString('es-AR')} km</span><span>· ${esc(v.combustible)}</span><span>· ${esc(v.transmision)}</span></div></div><div class="car-sale">${commercial&&offer.previous?`<p class="offer-previous">Antes: <del>${esc(v.moneda)} ${offer.previous.toLocaleString('es-AR')}</del>${offer.discount?` <span>Descuento indicado: ${offer.discount}%</span>`:''}</p>`:''}<div class="car-bottom"><span class="price">${price}</span><span class="status ${v.estado === 'Reservado' ? 'reserved' : ''}">${esc(v.estado)}</span></div><a class="details-link" href="detalle-vehiculo.html?id=${Number(v.id)}" aria-label="Ver detalles de ${name}">Ver detalles ↗</a>${commercial?`<a class="details-link" href="financiacion.html?vehiculo=${Number(v.id)}">Consultar financiación ↗</a>`:''}<a class="details-link" href="contacto.html?vehiculo=${Number(v.id)}">Consultar vehículo ↗</a><span class="card-demo">Precio y unidad de demostración</span></div></div></article>`;
}
export function sync() {
  for (const [key, cls] of [['pm-favorites', 'favorites-count'], ['pm-compare', 'compare-count']]) {
    const ids = read(key);
    document.querySelectorAll('.' + cls).forEach(e => e.textContent = ids.length);
    document.querySelectorAll('[data-key="' + key + '"]').forEach(b => b.setAttribute('aria-pressed', String(ids.includes(Number(b.dataset.id)))));
  }
}
export function setupSelection() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-key]');
    if (!b) return;
    const key = b.dataset.key, id = Number(b.dataset.id);
    if (!['pm-favorites', 'pm-compare'].includes(key) || !Number.isInteger(id)) return;
    const ids = read(key), exists = ids.includes(id);
    if (!exists && key === 'pm-compare' && ids.length >= MAX_COMPARACION) { toast('Podés comparar hasta tres vehículos. Quitá uno para agregar otro.'); return; }
    if (!commit(key, exists ? ids.filter(x => x !== id) : [...ids, id])) { toast('No se pudo guardar. Revisá los permisos de almacenamiento del navegador.'); document.dispatchEvent(new Event('storageproblem')); return; }
    toast(exists ? 'Vehículo quitado de la selección.' : 'Vehículo agregado ' + (key === 'pm-favorites' ? 'a favoritos.' : 'al comparador.'));
  });
  document.addEventListener('selectionchange', sync);
  window.addEventListener('storage', () => { sync(); document.dispatchEvent(new Event('selectionchange')); });
  sync();
  if (storageIssues().length) toast(storageIssues()[0]);
}
export function fallbackImages() {
  document.addEventListener('error', e => {
    if (e.target instanceof HTMLImageElement && !e.target.dataset.fallback) {
      e.target.dataset.fallback = 'true';
      e.target.alt = 'Fotografía no disponible';
      e.target.removeAttribute('src'); e.target.classList.add('photo-unavailable');
    }
  }, true);
}
export { publicVehicle };
