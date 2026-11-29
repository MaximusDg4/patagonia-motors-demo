import { readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { emptyState, parseState, stateParams, selectVehicles, rangeErrors, category } from '../js/catalogo-modelo.js';
const data = JSON.parse(await readFile(new URL('../data/vehiculos.json', import.meta.url)));
const run = query => selectVehicles(data, parseState(query));
assert.equal(data.length, 24);
assert.equal(new Set(data.map(v => v.id)).size, 24);
assert.equal(new Set(data.map(v => v.slug)).size, 24);
assert.equal(run('').length, 24);
assert(run('?q=TOYOTA%20hibrido').every(v => v.combustible === 'Híbrido'));
assert.equal(run('?q=TOYOTA%20hibrido').length, 1);
assert(run('?marca=Toyota&marca=Ford').every(v => ['Toyota', 'Ford'].includes(v.marca)));
assert.equal(run('?marca=Toyota&modelo=Corolla&anioMin=2022&anioMax=2022').length, 2);
assert(run('?categoria=pickup').every(v => category(v) === 'Pick-up'));
assert(run('?carroceria=Autos').every(v => v.carroceria === 'Autos'));
assert(run('?precio=20000000').every(v => v.moneda === 'ARS' && v.precio <= 20000000));
assert(run('?moneda=USD&precioMin=23000&precioMax=35000').every(v => v.moneda === 'USD' && v.precio >= 23000 && v.precio <= 35000));
assert(run('?estado=Reservado').every(v => v.estado === 'Reservado'));
assert(run('?condicion=0%20km').every(v => v.kilometraje === 0));
assert(run('?destacados=true').every(v => v.destacado));
assert(run('?oportunidades=true').every(v => v.oportunidad));
assert(run('?recientes=true').length < data.length);
for (const key of ['marca','modelo','combustible','transmision','traccion','estado']) {
  for (const value of new Set(data.map(v=>v[key]))) {
    const filtered = run(new URLSearchParams({[key]:value}));
    assert(filtered.length > 0);
    assert(filtered.every(v=>v[key]===value));
  }
}
assert(run('?kmMin=40000&kmMax=70000').every(v=>v.kilometraje>=40000&&v.kilometraje<=70000));
for (const [key, field] of [['km', 'kilometraje'], ['anio', 'anio']]) {
  for (const direction of ['asc', 'desc']) {
    const sorted = run('?orden=' + key + '-' + direction);
    assert(sorted.every((v,i) => !i || (v[field] - sorted[i-1][field]) * (direction === 'asc' ? 1 : -1) >= 0));
  }
}
const mixed = run('?orden=precio-asc');
assert(mixed.findIndex(v => v.moneda === 'USD') > mixed.findLastIndex(v => v.moneda === 'ARS'));
for (const moneda of ['ARS', 'USD']) {
  const sorted = run('?moneda=' + moneda + '&orden=precio-asc').filter(v => v.precio !== null);
  assert(sorted.every((v,i) => !i || v.precio >= sorted[i-1].precio));
}
assert.equal(run('?q=inexistente').length, 0);
assert.equal(rangeErrors(parseState('?anioMin=2024&anioMax=2020')).length, 1);
const hidden = [{...data[0],id:99,estado:'Vendido'},{...data[0],id:100,oculto:true},{...data[0],id:101,estado:'Oculto'}];
assert.equal(selectVehicles(hidden,emptyState()).length,0);
const state = parseState('?marca=Toyota&marca=Ford&modelo=Corolla&moneda=ARS&destacados=true&pagina=2&cantidad=24');
assert.deepEqual(parseState(stateParams(state)), state);
assert.equal(parseState('?pagina=-4&cantidad=1000&precioMin=NaN').pagina,1);
assert.equal(parseState('?cantidad=1000').cantidad,12);
console.log('Catálogo: datos, filtros combinados, acentos, aliases, monedas, ordenamientos, rangos, privacidad y URL: OK');
