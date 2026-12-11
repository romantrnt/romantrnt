import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {join} from 'node:path';
const dir=process.argv[2]||'dist',base=process.argv[3]||'/romantrnt/';
const walk=d=>readdirSync(d).flatMap(n=>statSync(join(d,n)).isDirectory()?walk(join(d,n)):[join(d,n)]);
function checkURL(url){if(!url.startsWith('/')||url.startsWith('//'))return;if(!url.startsWith(base))throw Error(`Wrong Pages base: ${url}`);const path=join(dir,decodeURIComponent(url.slice(base.length).split(/[?#]/)[0]));if(!existsSync(path))throw Error(`Missing built asset: ${path}`);}
for(const file of walk(dir)){
 if(!/\.(html|css|js|json)$/.test(file))continue;
 const text=readFileSync(file,'utf8');
 if(/chatgpt\.site|appgprj_|libfile_|Bearer\s+[a-zA-Z0-9_-]{16}/.test(text))throw Error(`Private hosting metadata found in public build: ${file}`);
 if(/\.html$/.test(file))for(const m of text.matchAll(/(?:src|href)="([^"#]+)"/g))checkURL(m[1]);
 if(/\.css$/.test(file))for(const m of text.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g))checkURL(m[1]);
 if(/["'(]\/assets\//.test(text))throw Error(`Unprefixed root asset URL in ${file}`);
}
if(existsSync(join(dir,'.openai')))throw Error('Private Site manifest must not be public.');
for(const n of ['engine.wasm','depot.webp','phone.png','tux.png','pop.png','zip.png','koala.png'])if(!existsSync(join(dir,'assets',n)))throw Error(`Missing ${n}`);
console.log(`Public build verified at base ${base}; CSS, font, image and WASM paths exist; no private hosting data.`);
