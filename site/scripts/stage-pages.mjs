import {existsSync,readFileSync,copyFileSync,mkdirSync,readdirSync,statSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
const site=process.cwd(),root=resolve(site,'..');
function git(...args){const r=spawnSync('git',['-C',root,...args],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);return r.stdout.trim();}
if(!existsSync(join(root,'.git'))||git('branch','--show-current')!=='personal-site-pages')throw Error('Stage only from site/ on the dedicated personal-site-pages branch.');
if(!/github\.com[/:]romantrnt\/romantrnt(?:\.git)?$/.test(git('remote','get-url','origin')))throw Error('Unexpected publication repository.');
if(git('diff','--name-only','HEAD','--','README.md','docs/readme/'))throw Error('Profile README or media has been modified.');
const verify=spawnSync(process.execPath,['scripts/verify-media.mjs'],{stdio:'inherit'});if(verify.status!==0)process.exit(verify.status||1);
function copy(dir,target){mkdirSync(target,{recursive:true});for(const name of readdirSync(dir)){const src=join(dir,name),dst=join(target,name);if(statSync(src).isDirectory())copy(src,dst);else copyFileSync(src,dst);}}
copyFileSync(join(site,'dist/index.html'),join(root,'index.html'));copy(join(site,'dist/assets'),join(root,'assets'));
const {writeFileSync}=await import('node:fs');writeFileSync(join(root,'.nojekyll'),'');
console.log('Staged the verified build at the Pages branch root. Profile files were left untouched.');
