import { category, condition, normalize, hasPrice, publicVehicle } from './catalogo-modelo.js';

export const reference = v => v.referencia || `PM-${String(v.id).padStart(3, '0')}`;
export const vehicleName = v => [v.marca, v.modelo, v.version, v.anio].filter(Boolean).join(' ');
export const priceText = v => hasPrice(v) ? `${v.moneda} ${v.precio.toLocaleString('es-AR')}` : 'Precio a consultar';
export function resolveVehicle(data, search) {
  const params = new URLSearchParams(search);
  const id = params.get('id');
  if (id !== null && (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id)))) return { status: 'invalid' };
  if (id === null && !params.get('slug')) return { status: 'invalid' };
  const vehicle = data.find(v => id !== null ? v.id === Number(id) : v.slug === params.get('slug'));
  if (!vehicle) return { status: 'missing' };
  if (vehicle.oculto || normalize(vehicle.estado) === 'oculto') return { status: 'hidden' };
  if (normalize(vehicle.estado) === 'vendido') return { status: 'sold', vehicle };
  if (!publicVehicle(vehicle)) return { status: 'hidden' };
  return { status: 'ready', vehicle };
}
export function galleryImages(v) {
  const seen = new Set();
  return (v.galeria || []).map((image, i) => typeof image === 'string' ? { src: image, label: `Imagen ${i + 1}`, ilustrativa: true } : { src: image.src, label: image.etiqueta || `Imagen ${i + 1}`, ilustrativa: image.ilustrativa !== false, referencia: image.referencia === true }).filter(image => {
    if (!image.src || seen.has(image.src)) return false;
    // Solo rutas locales relativas. No permitir que el JSON introduzca URLs ejecutables.
    if (/^(?:[a-z]+:|\/|\\)/i.test(image.src) || image.src.split(/[\\/]/).includes('..')) return false;
    seen.add(image.src); return true;
  });
}
export function similarVehicles(data, selected, limit = 4) {
  const score = v => (category(v) === category(selected) ? 12 : 0) + (v.marca === selected.marca ? 6 : 0) + (v.modelo === selected.modelo ? 8 : 0) + (v.moneda === selected.moneda && hasPrice(v) && hasPrice(selected) && Math.abs(v.precio - selected.precio) / selected.precio <= .25 ? 4 : 0) + (Math.abs(v.anio - selected.anio) <= 2 ? 2 : 0) + (v.combustible === selected.combustible ? 1 : 0);
  return data.filter(v => v.id !== selected.id && publicVehicle(v)).map(v => ({ v, score: score(v) })).filter(v => v.score > 0).sort((a,b) => b.score - a.score || a.v.id - b.v.id).slice(0, limit).map(item => item.v);
}
const valid = value => value !== null && value !== undefined && value !== '' && !(typeof value === 'number' && !Number.isFinite(value));
export function technicalGroups(v) {
  const groups = {
    'Información general': [['Marca', v.marca], ['Modelo', v.modelo], ['Versión', v.version], ['Año', v.anio], ['Kilometraje', Number.isFinite(v.kilometraje) ? v.kilometraje.toLocaleString('es-AR') + ' km' : null], ['Condición', condition(v)], ['Carrocería', category(v)], ['Color', v.color]],
    'Motorización': [['Motor', v.motor], ['Cilindrada', v.cilindrada], ['Potencia', v.potencia], ['Torque', v.torque], ['Combustible', v.combustible]],
    'Transmisión': [['Transmisión', v.transmision], ['Marchas', v.marchas], ['Tracción', v.traccion]],
    'Dimensiones y capacidad': [['Puertas', v.puertas], ['Plazas', v.plazas], ['Capacidad del baúl', v.capacidadBaul], ['Capacidad del tanque', v.capacidadTanque]]
  };
  return Object.entries(groups).map(([label, rows]) => [label, rows.filter(([,value]) => valid(value))]).filter(([,rows]) => rows.length);
}
export function equipmentGroups(v) {
  const groups = { Seguridad: [], Confort: [], Tecnología: [], Exterior: [], Otros: [] };
  if (Array.isArray(v.equipamiento)) for (const item of v.equipamiento) {
    if (typeof item !== 'string' || !item.trim()) continue;
    const key = normalize(item);
    const group = /airbag|abs|estabilidad|traccion|isofix|sensor/.test(key) ? 'Seguridad' : /aire acondicionado|climatizador|levantavidrio|cierre|direccion|crucero/.test(key) ? 'Confort' : /pantalla|bluetooth|android|carplay|camara|gps|multimedia/.test(key) ? 'Tecnología' : /llanta|faro|barra|espejo/.test(key) ? 'Exterior' : 'Otros';
    if (!groups[group].includes(item)) groups[group].push(item);
  }
  else if (v.equipamiento && typeof v.equipamiento === 'object') for (const key of Object.keys(groups)) groups[key] = Array.isArray(v.equipamiento[key]) ? v.equipamiento[key].filter(item => typeof item === 'string') : [];
  return Object.entries(groups).filter(([,items]) => items.length);
}
export function consultationMessage(v, reason = 'información') {
  const intent = { información: 'Quisiera recibir más información.', financiación: 'Quisiera consultar por financiación y anticipo.', permuta: 'Quisiera consultar por una permuta.', visita: 'Quisiera coordinar una visita.' };
  return `Hola, estoy interesado en el ${vehicleName(v)}, código de referencia ${reference(v)}. ${intent[reason] || intent.información}`;
}
export function serviceURL(page, v) {
  return `${page}.html?${new URLSearchParams({ vehiculo: String(v.id), nombre: vehicleName(v), referencia: reference(v) })}`;
}
