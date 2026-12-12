import React, {useEffect,useRef,useState} from 'react';
import {glyphs,letterInk} from './letter-forms';
import {sections} from './content';
import {asset} from './assets';
import {LoadingDither} from './LoadingDither';
import {PortalField} from './PortalField';
import {SectionPreview} from './SectionPreview';
import {TrafficLights} from './TrafficLights';

type Engine={reset:()=>void;impulse:(i:number)=>number;gravity:(v:number)=>void;tick:(dt:number)=>void;body:(i:number,f:number)=>number;vertex:(i:number,a:number,t:number)=>number;version:()=>number;variant_count:()=>number};

const quips=['Please do not feed the typography.','I have a degree in standing here.','Your letters are in good hands. Probably.','Found: one entire Linux desktop.','Management has left the building.'];
function Clerk({look,quip,onClick}:{look:{x:number;y:number};quip:number;onClick:()=>void}){return <button className="clerk" onClick={onClick} aria-label="Talk to the lost property clerk"><span className="speech">{quips[quip%quips.length]}</span><svg viewBox="0 0 260 260" aria-hidden="true"><ellipse cx="135" cy="239" rx="96" ry="11" fill="#000" opacity=".24"/><path d="M63 203C16 211 20 163 49 174C91 189 96 157 88 119C75 60 138 44 166 90C193 135 141 168 183 191C211 208 233 174 240 198C251 235 196 245 153 224C119 207 95 198 63 203Z" fill="#3867a8" stroke="#111b30" strokeWidth="6"/><path d="M104 141Q133 163 157 133Q146 189 120 169Z" fill="#16223b" stroke="#111b30" strokeWidth="3"/><path d="M127 167Q143 152 149 155" fill="none" stroke="#d68183" strokeWidth="10"/><ellipse cx="110" cy="108" rx="20" ry="30" transform="rotate(-17 110 108)" fill="#f6f3e9" stroke="#111b30" strokeWidth="4"/><ellipse cx="145" cy="103" rx="20" ry="30" transform="rotate(-17 145 103)" fill="#f6f3e9" stroke="#111b30" strokeWidth="4"/>{[111,146].map((x,i)=><ellipse key={i} cx={x+look.x*6} cy={105+look.y*8-i*4} rx="7" ry="12" fill="#10172b"/>)}<path d="M90 67Q96 49 106 65M133 56Q144 40 155 59" fill="none" stroke="#111b30" strokeWidth="5" strokeLinecap="round"/><path d="M177 82L194 69M167 67L171 49M188 97L207 95" stroke="#ebd2a9" strokeWidth="6"/></svg></button>}
export function Depot({night}:{night:boolean}){
 const [engine,setEngine]=useState<Engine|null>(null),[error,setError]=useState(false),[selected,setSelected]=useState(0),[changed,setChanged]=useState([0,0,0,0,0]),[quip,setQuip]=useState(0),[announcement,setAnnouncement]=useState(''),[look,setLook]=useState({x:0,y:0});
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),[sceneReady,setSceneReady]=useState(false);
 const letters=useRef<(HTMLButtonElement|null)[]>([]),canvas=useRef<HTMLCanvasElement|null>(null),inspector=useRef<HTMLElement|null>(null),stage=useRef<HTMLElement|null>(null),reduceRef=useRef(reduced);
 useEffect(()=>{let alive=true;fetch(asset('engine.wasm')+'?forms=12').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>WebAssembly.instantiate(b,{})).then(({instance})=>{const e=instance.exports as unknown as Engine;if(e.version()!==0x524f4d||e.variant_count()!==glyphs[0].length)throw Error();e.reset();if(alive)setEngine(e)}).catch(()=>{if(alive)setError(true)});return()=>{alive=false}},[]);
 useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)');const f=()=>setReduced(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
 useEffect(()=>{reduceRef.current=reduced;if(reduced)engine?.reset()},[reduced,engine]);
 useEffect(()=>{let alive=true;const image=new Image();image.src=asset('depot.webp');Promise.allSettled([image.decode(),document.fonts.ready]).then(()=>{if(alive)setSceneReady(true)});return()=>{alive=false}},[]);
 useEffect(()=>{if(!engine)return;let frame=0,last=0,clock=0;const ctx=canvas.current?.getContext('2d');const edges:number[][]=[];for(let a=0;a<12;a++)for(let b=a+1;b<12;b++){let d=0;for(let j=0;j<3;j++)d+=(engine.vertex(a,j,0)-engine.vertex(b,j,0))**2;if(d<4.1)edges.push([a,b])}
 const draw=(time:number)=>{const dt=last?Math.min((time-last)/1000,.032):.016;last=time;const still=reduceRef.current||document.hidden;if(!still){engine.tick(dt);clock+=dt}letters.current.forEach((el,i)=>{if(el)el.style.transform=still?'':`translate3d(${engine.body(i,0)}px,${engine.body(i,1)}px,0) rotate(${engine.body(i,2)}deg)`});if(ctx){ctx.clearRect(0,0,380,380);const p=Array.from({length:12},(_,i)=>{const z=engine.vertex(i,2,clock*.35),scale=72/(1+z*.12);return [190+engine.vertex(i,0,clock*.35)*scale,190+engine.vertex(i,1,clock*.35)*scale,z]});for(const[a,b]of edges){ctx.strokeStyle=`rgba(210,231,244,${.3+(p[a][2]+2)*.14})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(p[a][0],p[a][1]);ctx.lineTo(p[b][0],p[b][1]);ctx.stroke()}p.forEach(([x,y])=>{ctx.fillStyle='#e7eff5';ctx.fillRect(x-2,y-2,4,4)})}frame=requestAnimationFrame(draw)};frame=requestAnimationFrame(draw);return()=>cancelAnimationFrame(frame)},[engine]);

 const mutate=(i:number)=>{if(!engine)return;const v=engine.impulse(i);setChanged(old=>old.map((n,j)=>i===j?v:n));setSelected(i);setQuip(i);setAnnouncement(`${sections[i].name} selected.`)};
 const choose=(i:number)=>{setSelected(i);setQuip(i);setAnnouncement(`${sections[i].name} selected.`)};

 return <main id="top"><section ref={stage} className={'stage '+(reduced?'reduced':'')} aria-label="Interactive lost property depot" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();setLook({x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1})}}>
 <div className="scene-photo"/><div className="shade"/>
 {(!sceneReady||(!engine&&!error))&&<LoadingDither label="Loading the depot" reduced={reduced}/>}
 <div className="scene-heading"><h1><span className="sr-only">Roman. Objects out of place.</span><span aria-hidden="true">Objects out of place.</span></h1><p>I make software that leaves the screen.</p></div>
 <div className="letter-line" aria-label="Roman: interactive letters">{'ROMAN'.split('').map((l,i)=><button key={l} ref={el=>{letters.current[i]=el}} className={`letter letter-${i} state-${changed[i]}`} style={letterInk(i,changed[i]) as React.CSSProperties} aria-label={`Transform letter ${l}`} disabled={!engine} onPointerEnter={e=>{if(e.pointerType==='mouse')mutate(i)}} onClick={()=>mutate(i)}><span aria-hidden="true">{glyphs[i][changed[i]]}</span></button>)}</div>
 <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
 <button className="sculpture" onClick={()=>choose(4)} aria-label="Preview Playground"><canvas ref={canvas} width="380" height="380"/><span>Playground</span></button>
 <Clerk look={look} quip={quip} onClick={()=>{setQuip(q=>q+1)}}/>
 <div className="object-shelf" role="group" aria-label="Choose a section">{sections.map((section,i)=><button key={section.key} className={`object object-${i} ${selected===i?'selected':''}`} onClick={()=>choose(i)} aria-pressed={selected===i}><img src={asset(`portal-${section.icon}.svg`)} alt=""/><span>{section.name}</span></button>)}</div>
 <section className="inspector depot-inspector" ref={inspector} aria-label="Section preview"><div className="window-title"><TrafficLights/><span className="window-name">{sections[selected].name}</span></div><div className="inspector-body"><SectionPreview selected={selected}/></div></section>
 <span className="sr-only" role="status">{error?'Interactive letters unavailable. Sections still open.':engine?'Interactive letters ready.':'Loading interactive letters…'}</span>
 </section>
 <PortalField reduced={reduced}/>
 </main>;
}
