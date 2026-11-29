// Funciones puras de consulta, separadas del DOM para facilitar su migración.
export const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const publicVehicle = v => ['disponible', 'reservado'].includes(normalize(v.estado)) && !v.oculto;
export const condition = v => v.condicion || (v.kilometraje === 0 ? '0 km' : 'Usado');
export const category = v => v.categoria || ({ Autos: 'Sedán', Camionetas: 'Pick-up', Utilitarios: 'Utilitario' }[v.carroceria] || v.carroceria);
export function categoryMatch(v, value) {
  const aliases = { autos: ['sedan', 'hatchback', 'coupe'], camionetas: ['pick-up'], pickup: ['pick-up'], 'pick up': ['pick-up'], utilitarios: ['utilitario'] };
  const key = normalize(value);
  return (aliases[key] || [key]).includes(normalize(category(v))) || normalize(v.carroceria) === key;
}
export const hasPrice = v => typeof v.precio === 'number' && Number.isFinite(v.precio) && v.precio > 0;
export const multiKeys = ['marca', 'modelo', 'categoria', 'combustible', 'transmision', 'traccion', 'estado'];
export const flagKeys = ['destacados', 'recientes', 'oportunidades'];
export const scalarKeys = ['q', 'condicion', 'moneda', 'precioMin', 'precioMax', 'anioMin', 'anioMax', 'kmMin', 'kmMax'];
export const orders = ['recientes', 'precio-asc', 'precio-desc', 'km-asc', 'km-desc', 'anio-desc', 'anio-asc', 'marca'];
export function emptyState() {
  return { ...Object.fromEntries(multiKeys.map(k => [k, []])), ...Object.fromEntries(scalarKeys.map(k => [k, ''])), ...Object.fromEntries(flagKeys.map(k => [k, false])), orden: 'recientes', pagina: 1, cantidad: 12 };
}
export function parseState(search) {
  const params = new URLSearchParams(search), state = emptyState();
  multiKeys.forEach(k => state[k] = [...new Set(params.getAll(k).filter(Boolean))]);
  if (params.has('carroceria')) state.categoria.push(...params.getAll('carroceria'));
  scalarKeys.forEach(k => state[k] = (params.get(k) || '').slice(0, 200));
  if (params.get('precio')) { state.precioMax = params.get('precio'); state.moneda = 'ARS'; }
  flagKeys.forEach(k => state[k] = params.get(k) === 'true');
  state.orden = orders.includes(params.get('orden')) ? params.get('orden') : 'recientes';
  state.pagina = Math.max(1, Math.floor(Number(params.get('pagina')) || 1));
  state.cantidad = [12, 24, 48].includes(Number(params.get('cantidad'))) ? Number(params.get('cantidad')) : 12;
  for (const k of scalarKeys.filter(k => /Min|Max/.test(k))) if (state[k] && (!Number.isFinite(Number(state[k])) || Number(state[k]) < 0)) state[k] = '';
  if (!['ARS', 'USD'].includes(state.moneda)) state.moneda = '';
  return state;
}
export function stateParams(state) {
  const params = new URLSearchParams();
  multiKeys.forEach(k => state[k].forEach(v => params.append(k, v)));
  scalarKeys.forEach(k => { if (state[k] !== '') params.set(k, state[k]); });
  flagKeys.forEach(k => { if (state[k]) params.set(k, 'true'); });
  if (state.orden !== 'recientes') params.set('orden', state.orden);
  if (state.pagina > 1) params.set('pagina', state.pagina);
  if (state.cantidad !== 12) params.set('cantidad', state.cantidad);
  return params;
}
export function rangeErrors(state) {
  return [['precio', 'Precio'], ['anio', 'Año'], ['km', 'Kilometraje']].filter(([key]) => state[key + 'Min'] !== '' && state[key + 'Max'] !== '' && Number(state[key + 'Min']) > Number(state[key + 'Max'])).map(([, label]) => label + ': el mínimo debe ser menor o igual al máximo.');
}
export function selectVehicles(data, state) {
  const publicData = data.filter(publicVehicle);
  const latest = Math.max(...publicData.map(v => Date.parse(v.fechaIngreso) || 0), 0);
  const terms = normalize(state.q).split(/\s+/).filter(Boolean);
  const matches = publicData.filter(v => {
    const text = normalize([v.marca, v.modelo, v.version, v.anio, v.combustible, v.transmision, v.carroceria, category(v), v.motor, v.color, v.descripcion, ...(v.equipamiento || [])].join(' '));
    if (!terms.every(term => text.includes(term))) return false;
    if (state.condicion && normalize(condition(v)) !== normalize(state.condicion)) return false;
    if (state.moneda && v.moneda !== state.moneda) return false;
    if (!multiKeys.every(k => !state[k].length || state[k].some(value => k === 'categoria' ? categoryMatch(v, value) : normalize(v[k]) === normalize(value)))) return false;
    if (state.destacados && !v.destacado || state.oportunidades && !v.oportunidad) return false;
    if (state.recientes && (Date.parse(v.fechaIngreso) || 0) < latest - 30 * 86400000) return false;
    for (const [key, field] of [['precio', 'precio'], ['anio', 'anio'], ['km', 'kilometraje']]) {
      if (key === 'precio' && (!state.moneda || !hasPrice(v))) {
        if (state.moneda && (state.precioMin !== '' || state.precioMax !== '')) return false;
        continue;
      }
      if (state[key + 'Min'] !== '' && v[field] < Number(state[key + 'Min'])) return false;
      if (state[key + 'Max'] !== '' && v[field] > Number(state[key + 'Max'])) return false;
    }
    return true;
  });
  return matches.sort((a, b) => {
    let result = 0;
    if (state.orden.startsWith('precio')) {
      if (!state.moneda && a.moneda !== b.moneda) return a.moneda.localeCompare(b.moneda);
      if (hasPrice(a) !== hasPrice(b)) return hasPrice(a) ? -1 : 1;
      result = hasPrice(a) ? (a.precio - b.precio) * (state.orden === 'precio-desc' ? -1 : 1) : 0;
    } else if (state.orden.startsWith('km')) result = (a.kilometraje - b.kilometraje) * (state.orden === 'km-desc' ? -1 : 1);
    else if (state.orden.startsWith('anio')) result = (a.anio - b.anio) * (state.orden === 'anio-desc' ? -1 : 1);
    else if (state.orden === 'marca') result = (a.marca + ' ' + a.modelo).localeCompare(b.marca + ' ' + b.modelo, 'es');
    else result = (Date.parse(b.fechaIngreso) || 0) - (Date.parse(a.fechaIngreso) || 0);
    return result || a.id - b.id;
  });
}
