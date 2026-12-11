import {existsSync,copyFileSync,mkdirSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
const site=process.cwd(),root=resolve(site,'..');
function git(...args){const r=spawnSync('git',['-C',root,...args],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);return r.stdout.trim();}
if(!existsSync(join(root,'.git'))||git('branch','--show-current')!=='personal-site-pages')throw Error('Stage only from site/ on the dedicated source branch.');
if(!/github\.com[/:]romantrnt\/romantrnt(?:\.git)?$/.test(git('remote','get-url','origin')))throw Error('Unexpected publication repository.');
if(git('diff','--name-only','HEAD','--','README.md','docs/readme/'))throw Error('Profile README or media has been modified.');
for(const args of [['scripts/verify-media.mjs'],['scripts/verify-public-build.mjs','dist','/romantrnt/']]){const r=spawnSync(process.execPath,args,{stdio:'inherit'});if(r.status!==0)process.exit(r.status||1);}
const target=resolve(process.env.PAGES_STAGE_DIRECTORY||join(root,'..','roman-pages-public'));
if(existsSync(target)&&readdirSync(target).length)throw Error('Publication staging directory must be empty. Select a fresh PAGES_STAGE_DIRECTORY.');
function copy(dir,dst){mkdirSync(dst,{recursive:true});for(const name of readdirSync(dir)){const src=join(dir,name),out=join(dst,name);if(statSync(src).isDirectory())copy(src,out);else copyFileSync(src,out);}}
mkdirSync(target,{recursive:true});copyFileSync(join(site,'dist/index.html'),join(target,'index.html'));copy(join(site,'dist/assets'),join(target,'assets'));writeFileSync(join(target,'.nojekyll'),'');
const checked=spawnSync(process.execPath,['scripts/verify-public-build.mjs',target,'/romantrnt/'],{stdio:'inherit'});if(checked.status!==0)process.exit(checked.status||1);
console.log('Staged only the verified build at '+target+'. Publish it from a separate personal-site-live branch; never publish the source/profile branch.');
