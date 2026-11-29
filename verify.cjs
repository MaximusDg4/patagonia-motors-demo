const fs=require('node:fs'),path=require('node:path');
const errors=[];
const files=fs.readdirSync('.').filter(x=>x.endsWith('.html')).concat('panel/index.html');
for(const file of files){const html=fs.readFileSync(file,'utf8');for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){const url=m[1].split(/[?#]/)[0];if(url&&!url.includes(':')&&!fs.existsSync(path.resolve(path.dirname(file),url)))errors.push(file+': '+url)}}
const vehicles=JSON.parse(fs.readFileSync('data/vehiculos.json'));
if(vehicles.length<12||new Set(vehicles.map(v=>v.id)).size!==vehicles.length)errors.push('Datos JSON inválidos');
for(const v of vehicles)for(const image of v.galeria)if(!fs.existsSync(typeof image === "string" ? image : image.src))errors.push(image);
console.log(JSON.stringify({pages:files.length,vehicles:vehicles.length,errors},null,2));
process.exitCode=errors.length?1:0;
