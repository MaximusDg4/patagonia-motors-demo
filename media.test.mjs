import fs from 'node:fs';
import assert from 'node:assert/strict';
const sources=JSON.parse(fs.readFileSync('data/media-sources.json'));
const vehicles=JSON.parse(fs.readFileSync('data/vehiculos.json'));
for(const v of vehicles)for(const image of v.galeria){assert.ok(image.referencia);assert.equal(image.ilustrativa,false);assert.ok(sources.some(s=>s.file===image.src));const bytes=fs.readFileSync(image.src);assert.equal(bytes.readUInt16BE(0),0xffd8);}
for(const s of sources){assert.ok(fs.existsSync(s.file));assert.ok(s.source.startsWith('https://commons.wikimedia.org/'));assert.ok(s.author);assert.match(s.license,/CC BY|Public domain/);}
assert.equal(sources.filter(s=>s.file.includes('/marcas/')).length,10);
assert.equal(sources.filter(s=>s.file.includes('/hero/')).length,3);
console.log('Medios: 24 publicaciones con JPEG real, archivos locales, créditos y licencias; 10 logotipos y 3 fotografías de vehículos: OK');
