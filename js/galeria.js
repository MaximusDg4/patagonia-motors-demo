import { escapeHTML as esc } from './vehiculos.js';
import { galleryImages } from './detalle-modelo.js';


export function setupGallery(root, vehicle) {
  const images = galleryImages(vehicle);
  const empty = !images.length;
  if (empty) { root.innerHTML = '<p class="gallery-note">Sin fotografías disponibles.</p>'; return; }
  let active = 0, zoom = 1, touchStart = null;
  const dialog = document.querySelector('#gallery-dialog');
  root.innerHTML = `<div class="gallery-stage"><button class="gallery-open" aria-label="Ampliar imagen del vehículo"><img id="gallery-main" width="1000" height="660" alt=""></button><div class="gallery-arrows"><button type="button" data-gallery-step="-1" aria-label="Imagen anterior">←</button><button type="button" data-gallery-step="1" aria-label="Imagen siguiente">→</button></div><span id="gallery-counter" class="gallery-counter" role="status" aria-live="polite"></span><button id="gallery-enlarge" class="gallery-enlarge" aria-label="Abrir galería ampliada">Ampliar ↗</button></div><p class="gallery-note"></p><div class="gallery-thumbs" role="group" aria-label="Elegir imagen">${images.map((item,i) => `<button type="button" data-gallery-index="${i}" aria-label="${esc(item.label)}" aria-pressed="${i === 0}"><img src="${esc(item.src)}" alt="" width="100" height="66" loading="lazy"><span>${i+1}</span></button>`).join('')}</div>`;
  const main = root.querySelector('#gallery-main'), large = dialog.querySelector('#lightbox-image');
  function paint() {
    const image = images[active];
    for (const img of [main, large]) { delete img.dataset.fallback; img.src = image.src; img.alt = `${vehicle.marca} ${vehicle.modelo}: fotografía de referencia del modelo`; }
    root.querySelector('.gallery-note').textContent = 'Fotografía de referencia del modelo. Año, versión, color y equipamiento pueden variar. No corresponde a una unidad en venta.';
    root.querySelector('#gallery-counter').textContent = empty ? 'Sin fotografías' : `${active+1} / ${images.length}`;
    dialog.querySelector('#lightbox-counter').textContent = empty ? 'Sin fotografías · Recurso provisional' : `${active+1} / ${images.length} · ${image.label}`;
    root.querySelectorAll('[data-gallery-index]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.galleryIndex) === active)));
    document.querySelectorAll('[data-gallery-step]').forEach(button => button.disabled = images.length < 2);
    zoom = 1; updateZoom();
  }
  if (empty) root.querySelector('.gallery-thumbs').replaceChildren();
  function updateZoom() {
    large.style.transform = `scale(${zoom})`;
    dialog.querySelector('#zoom-level').textContent = Math.round(zoom*100) + '%';
    dialog.querySelector('#zoom-out').disabled = zoom <= 1;
    dialog.querySelector('#zoom-in').disabled = zoom >= 2;
  }
  function step(direction) { active = (active + direction + images.length) % images.length; paint(); }
  const open = () => { dialog.showModal(); document.body.classList.add('detail-modal-open'); paint(); };
  root.querySelector('.gallery-open').onclick = open;
  root.querySelector('#gallery-enlarge').onclick = open;
  root.addEventListener('click', e => { const thumb = e.target.closest('[data-gallery-index]'); if (thumb) { active = Number(thumb.dataset.galleryIndex); paint(); } });
  for (const el of [root, dialog]) {
    el.addEventListener('click', e => { const button = e.target.closest('[data-gallery-step]'); if (button && !button.disabled) step(Number(button.dataset.galleryStep)); });
    el.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
      if (e.key === 'Escape' && dialog.open) { e.preventDefault(); e.stopPropagation(); dialog.close(); }
    });
  }
  for (const stage of [root.querySelector('.gallery-stage'), dialog.querySelector('.lightbox-stage')]) {
    stage.addEventListener('touchstart', e => { if (e.touches.length === 1) touchStart = { x:e.touches[0].clientX, y:e.touches[0].clientY }; else touchStart = null; }, {passive:true});
    stage.addEventListener('touchend', e => { if (!touchStart || !e.changedTouches.length) return; const dx=e.changedTouches[0].clientX-touchStart.x,dy=e.changedTouches[0].clientY-touchStart.y; if (zoom === 1 && Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)) step(dx<0?1:-1); touchStart=null; }, {passive:true});
  }
  dialog.querySelector('#close-gallery').onclick = () => dialog.close();
  dialog.querySelector('#zoom-in').onclick = () => { zoom=Math.min(2,zoom+.25);updateZoom(); };
  dialog.querySelector('#zoom-out').onclick = () => { zoom=Math.max(1,zoom-.25);updateZoom(); };
  const fullscreen = dialog.querySelector('#gallery-fullscreen');
  fullscreen.hidden = !dialog.requestFullscreen;
  fullscreen.onclick = async () => {
    try { if (document.fullscreenElement === dialog) await document.exitFullscreen(); else await dialog.requestFullscreen(); }
    catch { dialog.querySelector('#lightbox-status').textContent='La pantalla completa no está disponible. Podés seguir usando la galería ampliada.'; }
  };
  dialog.addEventListener('close', () => { document.body.classList.remove('detail-modal-open'); if (document.fullscreenElement === dialog) document.exitFullscreen().catch(()=>{}); zoom=1;updateZoom(); });
  paint();
}
