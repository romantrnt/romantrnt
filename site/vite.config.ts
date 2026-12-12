import {defineConfig} from 'vite';
import {readFileSync,existsSync,mkdirSync,writeFileSync,unlinkSync,rmdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {routes} from './scripts/routes.mjs';
// Missing thread entry points use the real app shell and are temporary source files.
const temporary:string[]=[];
for(const route of routes){const file=resolve(process.cwd(),route,'index.html');if(!existsSync(file)){mkdirSync(dirname(file),{recursive:true});writeFileSync(file,readFileSync('index.html'));temporary.push(file)}}
export default defineConfig({plugins:[{name:'thread-entry-points',closeBundle(){for(const file of temporary){unlinkSync(file);try{rmdirSync(dirname(file))}catch{}}}}],build:{assetsInlineLimit:0,rollupOptions:{input:Object.fromEntries(routes.map((r:string)=>[r||'home',resolve(process.cwd(),r,'index.html')]))}}});
