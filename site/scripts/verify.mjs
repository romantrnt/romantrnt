import {readFileSync,readdirSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const bytes=readFileSync('public/assets/engine.wasm');
assert.equal(bytes.subarray(0,4).toString('hex'),'0061736d');
const {instance}=await WebAssembly.instantiate(bytes,{});const e=instance.exports;
assert.equal(e.version(),0x524f4d);e.reset();assert.equal(e.body(0,0),0);
assert.equal(e.impulse(0),1);e.tick(.016);assert.ok(e.body(0,1)<0);
for(let i=0;i<400;i++)e.tick(.016);assert.ok(Math.abs(e.body(0,1))<.01,'spring returns home');
e.gravity(1);for(let i=0;i<120;i++)e.tick(.016);assert.ok(Math.abs(e.body(1,1))>1,'zero-gravity body moves');
for(let i=0;i<12;i++)for(let axis=0;axis<3;axis++)assert.ok(Number.isFinite(e.vertex(i,axis,.5)));
e.reset();for(let i=0;i<5;i++)for(let f=0;f<4;f++)assert.equal(e.body(i,f),0);
assert.notEqual(e.vertex(0,0,0),e.vertex(0,0,1));
assert.equal(e.variant_count(),12);
for(let letter=0;letter<5;letter++){
 e.reset();
 const cycle=Array.from({length:12},()=>e.impulse(letter));
 assert.deepEqual(cycle,[1,2,3,4,5,6,7,8,9,10,11,0],'all twelve variants are reachable before repeating');
 assert.equal(e.body((letter+1)%5,3),0,'letter counters remain independent');
}
e.reset();assert.equal(e.impulse(0),1,'reset restarts mutation cycle');
const source=readFileSync('src/main.tsx','utf8')+readFileSync('src/content.ts','utf8')+readFileSync('src/topics.json','utf8');const links=[...source.matchAll(/https:\/\/[^\s'"`]+/g)].map(m=>m[0]);
assert.ok(links.every(l=>l.startsWith('https://github.com/romantrnt')||l.startsWith('https://romantrnt.github.io/')||l.startsWith('https://www.linkedin.com/in/romantrnt/')));
for(const file of ['phone.png','tux.png','pop.png','zip.png','koala.png','mascot.png','depot.webp','engine.wasm'])assert.ok(existsSync(`public/assets/${file}`),file);
assert.ok(existsSync('dist/index.html'));assert.ok(readdirSync('dist/assets').some(f=>f.endsWith('.wasm')));
console.log('PASS: real WASM identity, impulses, spring settlement, zero-gravity motion, 3D vertices, twelve-state independent mutation cycles, reset, public links, and packaged assets.');
