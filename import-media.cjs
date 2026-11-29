// Importador de recursos reales de Wikimedia Commons. No genera imágenes.
const fs=require('node:fs');
const path=require('node:path');
const headers={'User-Agent':'PatagoniaMotorsDemo/1.0 (local demo; Wikimedia Commons attribution importer)'};
const queries={corolla:'"Toyota Corolla" XEi 2022',ranger:'"Ford Ranger" 2021',taos:'"Volkswagen Taos"',cruze:'"Chevrolet Cruze" 2021',kangoo:'"Renault Kangoo" Express',renegade:'"Jeep Renegade" Sport',cronos:'"Fiat Cronos"',208:'"Peugeot 208" 2022',frontier:'"Nissan Frontier" 2022','hr-v':'"Honda HR-V" 2020',hilux:'"Toyota Hilux" 2021',saveiro:'"Volkswagen Saveiro"',leaf:'"Nissan Leaf" 2020',logan:'"Renault Logan" 2019',ecosport:'"Ford EcoSport" 2020',amarok:'"Volkswagen Amarok" 2021',onix:'"Chevrolet Onix" 2022',partner:'"Peugeot Partner" Argentina',civic:'"Honda Civic" EXL 2018',compass:'"Jeep Compass" 2020',yaris:'"Toyota Yaris" 2023'};
const brands=['Toyota','Ford','Volkswagen','Chevrolet','Fiat','Renault','Peugeot','Nissan','Jeep','Honda'];
const strip=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(params){const url=new URL('https://commons.wikimedia.org/w/api.php');url.search=new URLSearchParams({action:'query',format:'json',...params});for(let attempt=0;attempt<5;attempt++){const response=await fetch(url,{headers});if(response.status===429){await sleep(6000*(attempt+1));continue;}if(!response.ok)throw Error('Commons HTTP '+response.status);return response.json();}throw Error('Commons limitó temporalmente las solicitudes');}
async function research(){
  const results={};
  for(const[key,q]of [...Object.entries(queries),...brands.map(b=>['logo-'+b,b+' logo filetype:svg'])]){
    await sleep(1800);
    const json=await api({generator:'search',gsrsearch:q+(key.startsWith('logo')?'':' filetype:bitmap'),gsrnamespace:6,gsrlimit:6,prop:'imageinfo',iiprop:'url|extmetadata|size',iiurlwidth:1600});
    results[key]=Object.values(json.query?.pages||{}).sort((a,b)=>a.index-b.index).map(p=>({title:p.title,width:p.imageinfo?.[0]?.width,height:p.imageinfo?.[0]?.height,license:p.imageinfo?.[0]?.extmetadata?.LicenseShortName?.value,description:strip(p.imageinfo?.[0]?.extmetadata?.ImageDescription?.value).slice(0,180)}));
    console.log(key,JSON.stringify(results[key]));
    fs.writeFileSync('media-candidates.json',JSON.stringify(results,null,2));
  }
  fs.writeFileSync('media-candidates.json',JSON.stringify(results,null,2));
}
if(process.argv[2]==='search')research().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={api,strip,sleep};
