import { getVehicles, card, sync, escapeHTML } from './vehiculos.js';
import { toast } from './ui.js';
import { category, condition, publicVehicle, emptyState, parseState, stateParams, selectVehicles, multiKeys, scalarKeys, flagKeys, rangeErrors } from './catalogo-modelo.js';

const labels = { marca: 'Marca', modelo: 'Modelo', categoria: 'Carrocería', combustible: 'Combustible', transmision: 'Transmisión', traccion: 'Tracción', estado: 'Disponibilidad', q: 'Búsqueda', condicion: 'Condición', moneda: 'Moneda', precioMin: 'Precio desde', precioMax: 'Precio hasta', anioMin: 'Año desde', anioMax: 'Año hasta', kmMin: 'Km desde', kmMax: 'Km hasta', destacados: 'Destacados', recientes: 'Últimos ingresos', oportunidades: 'Oportunidades' };
const esc = escapeHTML;

export async function catalog() {
  const grid = document.querySelector('#catalog-grid');
  if (!grid) return;
  document.querySelector('.dropdown-toggle').setAttribute('aria-current', 'page');
  let data = [], state = parseState(location.search), view = 'grid', loadStatus = 'loading';
  const form = document.querySelector('#catalog-filters');
  const dialog = document.querySelector('#filter-dialog');
  const query = document.querySelector('#catalog-query');
  const mobile = matchMedia('(max-width: 900px)');
  const toolbar = document.querySelector('.result-tools');
  const paginationBar = document.querySelector('.pagination-bar');
  try { view = localStorage.getItem('pm-catalog-view') === 'list' ? 'list' : 'grid'; } catch { /* Almacenamiento opcional. */ }
  const unique = values => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'es'));
  const options = key => unique(data.map(v => key === 'categoria' ? category(v) : v[key]).filter(Boolean));
  function checkboxes(key, values) {
    return unique([...values, ...state[key]]).map(value => `<label class="check-option"><input type="checkbox" name="${key}" value="${esc(value)}" ${state[key].includes(value) ? 'checked' : ''}><span>${esc(value)}</span></label>`).join('');
  }
  function models() {
    return checkboxes('modelo', unique(data.filter(v => !state.marca.length || state.marca.includes(v.marca)).map(v => v.modelo)));
  }
  const group = (title, body, open = false) => `<details class="filter-group" ${open ? 'open' : ''}><summary>${title}<span aria-hidden="true">+</span></summary><div class="filter-options">${body}</div></details>`;
  const range = (key, minLabel, maxLabel) => `<div class="range-fields"><label>${minLabel}<input name="${key}Min" type="number" min="0" step="1" inputmode="numeric" value="${esc(state[key + 'Min'])}" placeholder="Sin mínimo"></label><label>${maxLabel}<input name="${key}Max" type="number" min="0" step="1" inputmode="numeric" value="${esc(state[key + 'Max'])}" placeholder="Sin máximo"></label></div>`;
  function buildFilters() {
    document.querySelector('#filter-fields').innerHTML =
      group('Condición', `<label class="check-option"><input name="condicion" type="radio" value="" ${!state.condicion ? 'checked' : ''}>Todos</label>` + unique(data.map(condition)).map(value => `<label class="check-option"><input name="condicion" type="radio" value="${esc(value)}" ${state.condicion === value ? 'checked' : ''}>${value === 'Usado' ? 'Usados' : esc(value)}</label>`).join(''), true) +
      group('Marca', checkboxes('marca', options('marca')), true) +
      group('Modelo', '<div id="model-options">' + models() + '</div>', Boolean(state.modelo.length)) +
      group('Carrocería', checkboxes('categoria', options('categoria')), true) +
      group('Precio', `<label class="filter-select">Moneda<select name="moneda"><option value="">Todas las monedas</option>${['ARS', 'USD'].map(v => `<option ${state.moneda === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label><p class="filter-hint">Elegí ARS o USD para filtrar por importe. No convertimos monedas.</p><fieldset id="price-range" ${!state.moneda ? 'disabled' : ''}>${range('precio', 'Mínimo', 'Máximo')}</fieldset>`, true) +
      group('Año', range('anio', 'Desde', 'Hasta'), Boolean(state.anioMin || state.anioMax)) +
      group('Kilometraje', range('km', 'Desde', 'Hasta'), Boolean(state.kmMin || state.kmMax)) +
      ['combustible', 'transmision', 'traccion', 'estado'].map(k => group(labels[k], checkboxes(k, options(k)), Boolean(state[k].length))).join('') +
      group('Más opciones', flagKeys.map(key => `<label class="check-option"><input name="${key}" type="checkbox" ${state[key] ? 'checked' : ''}>${labels[key]}</label>`).join('') + '<p class="filter-hint">Últimos ingresos: 30 días respecto al ingreso más reciente de esta demo.</p>', true);
  }
  function syncControls() {
    query.value = state.q;
    document.querySelector('#catalog-sort').value = state.orden;
    document.querySelector('#page-size').value = state.cantidad;
  }
  function updateURL(push = false) {
    const params = stateParams(state).toString();
    const target = location.pathname + (params ? '?' + params : '') + location.hash;
    if (target !== location.pathname + location.search + location.hash) history[push ? 'pushState' : 'replaceState'](null, '', target);
  }
  function activeFilters() {
    const entries = [];
    multiKeys.forEach(k => state[k].forEach(v => entries.push([k, v, labels[k] + ': ' + v])));
    scalarKeys.forEach(k => { if (state[k]) entries.push([k, '', labels[k] + ': ' + state[k]]); });
    flagKeys.forEach(k => { if (state[k]) entries.push([k, '', labels[k]]); });
    document.querySelector('#active-filters').innerHTML = entries.map(([key, value, label]) => `<button type="button" class="filter-chip" data-remove="${key}" data-value="${esc(value)}" aria-label="Quitar ${esc(label)}">${esc(label)} <span aria-hidden="true">×</span></button>`).join('') + (entries.length ? '<button type="button" class="clear-filters">Limpiar filtros</button>' : '');
    document.querySelector('#filter-count').textContent = entries.length;
  }
  function render() {
    if (loadStatus !== 'ready') return;
    const errors = rangeErrors(state);
    document.querySelector('#filter-validation').textContent = errors.join(' ') || (!state.moneda && (state.precioMin || state.precioMax) ? 'Elegí una moneda para aplicar los límites de precio compartidos en la URL.' : '');
    const results = errors.length ? [] : selectVehicles(data, state);
    const pages = Math.max(1, Math.ceil(results.length / state.cantidad));
    state.pagina = Math.min(state.pagina, pages);
    updateURL();
    try { sessionStorage.setItem('pm-catalog-return', 'vehiculos.html' + location.search); } catch { /* El enlace de regreso tiene una alternativa sin filtros. */ }
    document.querySelector('#result-count').textContent = results.length + (results.length === 1 ? ' vehículo encontrado' : ' vehículos encontrados');
    document.querySelector('#currency-notice').hidden = !state.orden.startsWith('precio') || Boolean(state.moneda);
    const start = (state.pagina - 1) * state.cantidad;
    grid.setAttribute('aria-busy', 'false');
    grid.classList.toggle('list-view', view === 'list');
    grid.innerHTML = results.length ? results.slice(start, start + state.cantidad).map(card).join('') : `<div class="catalog-state"><span class="state-symbol" aria-hidden="true">—</span><h3>${data.length ? 'No encontramos esa combinación.' : 'Nuevos caminos, muy pronto.'}</h3><p>${data.length ? 'Probá con menos filtros o una búsqueda diferente.' : 'Todavía no hay unidades publicadas en el catálogo.'}</p><button class="button clear-filters" type="button">Limpiar filtros</button></div>`;
    activeFilters();
    document.querySelector('#page-summary').textContent = results.length ? `${start + 1}–${Math.min(start + state.cantidad, results.length)} de ${results.length}` : '0 resultados';
    const numbers = [...new Set([1, state.pagina - 1, state.pagina, state.pagina + 1, pages])].filter(n => n > 0 && n <= pages).sort((a, b) => a - b);
    let previous = 0;
    const buttons = numbers.map(n => { const gap = n - previous > 1 ? '<span aria-hidden="true">…</span>' : ''; previous = n; return gap + `<button type="button" data-page="${n}" ${n === state.pagina ? 'aria-current="page"' : ''} aria-label="Página ${n}">${n}</button>`; }).join('');
    document.querySelector('#pagination').innerHTML = `<button type="button" data-page="${state.pagina - 1}" ${state.pagina <= 1 ? 'disabled' : ''} aria-label="Página anterior">←</button>${buttons}<button type="button" data-page="${state.pagina + 1}" ${state.pagina >= pages ? 'disabled' : ''} aria-label="Página siguiente">→</button>`;
    document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    sync();
  }
  function changed() { state.pagina = 1; render(); }
  function clearFilters() {
    const { orden, cantidad } = state;
    state = { ...emptyState(), orden, cantidad };
    buildFilters(); syncControls(); changed();
  }
  async function load() {
    loadStatus = 'loading';
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = '<div class="catalog-state"><span class="loading-line"></span><h3>Cargando tu próximo camino…</h3><p>Estamos preparando el catálogo.</p></div>';
    document.querySelector('#result-count').textContent = 'Cargando vehículos…';
    toolbar.hidden = true; paginationBar.hidden = true;
    try {
      data = (await getVehicles()).filter(publicVehicle);
      document.querySelector('#stock-count').textContent = `${data.filter(v => v.estado === 'Disponible').length} disponibles · ${data.length} unidades publicadas`;
      loadStatus = 'ready';
      buildFilters(); syncControls(); render();
      toolbar.hidden = false; paginationBar.hidden = false;
    } catch {
      loadStatus = 'error';
      grid.setAttribute('aria-busy', 'false');
      document.querySelector('#stock-count').textContent = 'Catálogo temporalmente no disponible';
      document.querySelector('#result-count').textContent = 'No pudimos cargar el catálogo';
      grid.innerHTML = '<div class="catalog-state"><h3>Hagamos otro intento.</h3><p>No pudimos cargar los vehículos. Revisá la conexión y que el servidor local esté iniciado.</p><button class="button" id="retry-catalog" type="button">Reintentar</button></div>';
      toolbar.hidden = true; paginationBar.hidden = true;
      document.querySelector('#retry-catalog').onclick = load;
    }
  }
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', e => {
    const field = e.target, key = field.name;
    if (multiKeys.includes(key)) state[key] = [...form.querySelectorAll(`[name="${key}"]:checked`)].map(input => input.value);
    else if (flagKeys.includes(key)) state[key] = field.checked;
    else if (scalarKeys.includes(key)) state[key] = field.value;
    if (key === 'marca') {
      const allowed = new Set(data.filter(v => !state.marca.length || state.marca.includes(v.marca)).map(v => v.modelo));
      state.modelo = state.modelo.filter(value => allowed.has(value));
      document.querySelector('#model-options').innerHTML = models();
    }
    if (key === 'moneda') {
      const rangeElement = document.querySelector('#price-range');
      rangeElement.disabled = !state.moneda;
      if (!state.moneda) {
        state.precioMin = ''; state.precioMax = '';
        rangeElement.querySelectorAll('input').forEach(input => input.value = '');
      }
    }
    changed();
  });
  query.addEventListener('input', () => { state.q = query.value.slice(0, 200); changed(); });
  document.querySelector('#catalog-search').onsubmit = e => { e.preventDefault(); state.q = query.value.slice(0, 200); changed(); };
  document.querySelector('#catalog-sort').onchange = e => { state.orden = e.target.value; changed(); };
  document.querySelector('#page-size').onchange = e => { state.cantidad = Number(e.target.value); changed(); };
  document.addEventListener('click', e => {
    if (e.target.closest('.clear-filters')) clearFilters();
    const chip = e.target.closest('[data-remove]');
    if (chip) {
      const key = chip.dataset.remove;
      if (multiKeys.includes(key)) state[key] = state[key].filter(v => v !== chip.dataset.value);
      else state[key] = flagKeys.includes(key) ? false : '';
      if (key === 'moneda') { state.precioMin = ''; state.precioMax = ''; }
      if (key === 'marca' && state.marca.length) state.modelo = state.modelo.filter(m => data.some(v => v.modelo === m && state.marca.includes(v.marca)));
      buildFilters(); syncControls(); changed();
      const heading = document.querySelector('#result-count'); heading.tabIndex = -1;
      (dialog.open ? document.querySelector('#apply-filters') : heading).focus({ preventScroll: true });
    }
    const pageButton = e.target.closest('[data-page]');
    if (pageButton && !pageButton.disabled) {
      state.pagina = Number(pageButton.dataset.page); updateURL(true); render();
      const heading = document.querySelector('#result-count'); heading.tabIndex = -1; heading.focus({ preventScroll: true }); heading.scrollIntoView({ block: 'start' });
    }
    const viewButton = e.target.closest('[data-view]');
    if (viewButton) { view = viewButton.dataset.view; try { localStorage.setItem('pm-catalog-view', view); } catch { toast('La vista se aplicó, pero no se pudo guardar la preferencia.'); } render(); }
  });
  window.addEventListener('popstate', () => { state = parseState(location.search); buildFilters(); syncControls(); render(); });
  function placeFilters() {
    if (!mobile.matches && dialog.open) dialog.close();
    (mobile.matches ? document.querySelector('#mobile-filter-slot') : document.querySelector('#desktop-filters')).append(form);
  }
  mobile.addEventListener('change', placeFilters); placeFilters();
  document.querySelector('#open-filters').onclick = () => { dialog.showModal(); document.body.classList.add('filters-open'); };
  document.querySelector('#close-filters').onclick = () => dialog.close();
  document.querySelector('#apply-filters').onclick = () => dialog.close();
  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dialog.close(); }
  });
  dialog.addEventListener('close', () => { document.body.classList.remove('filters-open'); if (mobile.matches) document.querySelector('#open-filters').focus(); });
  dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });

  await load();
}
