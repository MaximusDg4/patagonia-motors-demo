const {api,strip,sleep}=require('./import-media.cjs');
const fs=require('node:fs');
const photos={corolla:'Toyota Corolla 2.0 XEi 2022.jpg',ranger:'Ford Ranger 2.2 FX4 4x2 2020.jpg',taos:'Volkswagen Taos 1X7A0365.jpg',cruze:'Chevrolet Cruze 1.4T Premier 2021.jpg',kangoo:'2021 Renault Kangoo 1.6 Express Confort.jpg',renegade:'Jeep Renegade 1.8 Sport 2018 (43134425314).jpg',cronos:'2022 Fiat Cronos 1.3 GSE Drive.jpg','cronos-2024':'2024 Fiat Cronos 1.3 GSE Precision.jpg',208:'2022 Peugeot 208 1.2 Like.jpg',frontier:'2022 Nissan Frontier 2.3 X-Gear 4x4 (Argentina).jpg',hrv:'2020 Honda HR-V EX 1.8L AWD, 1.4.20.jpg',hilux:'2021 Toyota HiLux IMG 3883.jpg',saveiro:'Volkswagen Saveiro 1.6 Power 2022.jpg',leaf:'Nissan Leaf 2020 (52683514428).jpg',logan:'Renault Logan, Bariloche.jpg',ecosport:'2020 Ford EcoSport SE AWD, front left, 10-24-2026.jpg',amarok:'Volkswagen Amarok V6 TDi Extreme 4Motion 2021.jpg',onix:'2022 Chevrolet Onix 1.2 LT hatchback.jpg',partner:'Peugeot Partner 1.6 HDi Cargo 2010 (20694790490).jpg',civic:'2018 Honda Civic EX, Front Left, 05-09-2021.jpg',compass:'Jeep Compass 2.4 Longitude 4x4 2018.jpg',yaris:'2022 Toyota Yaris Sport Premium 60th Anniversary.jpg'};
const logos={Toyota:'Toyota EU.svg',Ford:'Ford-Logo-Vector.svg',Volkswagen:'Volkswagen logo 2019.svg',Chevrolet:'Chevrolet simple logo.svg',Fiat:'FIAT logo (2020).svg',Renault:'Renault 2021.svg',Peugeot:'Wordmark Peugeot 2021.svg',Nissan:'Nissan 2020 logo.svg',Jeep:'Jeep logo.svg',Honda:'Honda Logo.svg'};
async function run(){
 const entries=[...Object.entries(photos).map(([key,title])=>({key,title,file:`assets/img/vehiculos/${key}.jpg`})),...Object.entries(logos).map(([key,title])=>({key,title,file:`assets/img/marcas/${key.toLowerCase()}.svg`}))];
 const result=await api({titles:entries.map(e=>'File:'+e.title).join('|'),prop:'imageinfo',iiprop:'url|extmetadata|size|mime',iiurlwidth:1600});
 const pages=Object.values(result.query.pages);const credits=[];
 for(const entry of entries){
  const page=pages.find(p=>p.title==='File:'+entry.title);const info=page?.imageinfo?.[0];if(!info)throw Error('Falta '+entry.title);
  const meta=info.extmetadata;const license=strip(meta.LicenseShortName?.value);if(!/CC BY|CC0|Public domain|PD|public domain/i.test(license))throw Error('Revisar licencia '+license+' '+entry.title);
  const url=entry.file.endsWith('.svg')?info.url:info.thumburl||info.url;
  let response;for(let i=0;i<5;i++){response=await fetch(url);if(response.ok)break;await sleep(4000*(i+1));}if(!response.ok)throw Error('Descarga '+response.status+' '+url);
  const data=Buffer.from(await response.arrayBuffer());if(entry.file.endsWith('.jpg')&&!(data[0]===255&&data[1]===216))throw Error('No es JPEG '+entry.key);
  fs.mkdirSync(require('node:path').dirname(entry.file),{recursive:true});fs.writeFileSync(entry.file,data);
  credits.push({...entry,source:info.descriptionurl,download:url,author:strip(meta.Artist?.value),license,licenseUrl:meta.LicenseUrl?.value||'https://commons.wikimedia.org/wiki/Commons:Licensing',description:strip(meta.ImageDescription?.value),changes:'Miniatura de Wikimedia Commons; encuadre visual mediante object-fit. Fotografía de referencia, no de una unidad de la agencia.'});
  fs.writeFileSync('data/media-sources.json',JSON.stringify(credits,null,2));console.log(entry.key,license,data.length);await sleep(1100);
 }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
