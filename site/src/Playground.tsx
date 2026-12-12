import {useEffect,useRef,useState} from 'react';
import type {KeyboardEvent,PointerEvent as ReactPointerEvent} from 'react';
import {asset} from './assets';
import {glyphs} from './letter-forms';
type Shape={name:string;kind:'letter'|'box'|'star';x:number;y:number;angle:number;color:string;variant:number};
type Engine={reset:()=>void;impulse:(i:number)=>number;variant_count:()=>number;version:()=>number};
const colours=['#c87559','#bcaa68','#7690b5','#769c93','#b684a5','#ddddcd'];
const initial:Shape[]=[
 {name:'R',kind:'letter',x:18,y:30,angle:-12,color:'#c87559',variant:0},
 {name:'O',kind:'letter',x:49,y:27,angle:14,color:'#bcaa68',variant:0},
 {name:'M',kind:'letter',x:76,y:40,angle:-8,color:'#7690b5',variant:0},
 {name:'Box',kind:'box',x:30,y:75,angle:10,color:'#769c93',variant:0},
 {name:'Star',kind:'star',x:72,y:76,angle:-18,color:'#b684a5',variant:0}
];
const turnAngle=(a:number)=>((a+180)%360+360)%360-180;
function Toy({kind}:{kind:Shape['kind']}){return <svg viewBox="0 0 100 100" aria-hidden="true">{kind==='box'?<><path d="M15 22L65 10 89 28 83 83 30 94 10 73Z" fill="currentColor" stroke="#222a32" strokeWidth="4"/><path d="M15 22L36 39 89 28M36 39L30 94" fill="none" stroke="#222a32" strokeWidth="4"/><path d="M15 22L36 39 30 94 10 73Z" fill="#0003"/><path d="M24 22L65 15 79 26 38 33Z" fill="#fff5"/></>:<><path d="M49 5L61 34 94 37 70 58 77 92 48 76 19 92 26 59 3 36 36 33Z" fill="currentColor" stroke="#222a32" strokeWidth="4"/><path d="M49 5L48 55 3 36M48 55L77 92M48 55L94 37" fill="none" stroke="#fff4" strokeWidth="3"/></>}</svg>}
export function Playground({mini=false}:{mini?:boolean}){
 const [items,setItems]=useState<Shape[]>(()=>initial.map(i=>({...i}))),[selected,setSelected]=useState(0),[engine,setEngine]=useState<Engine|null>(null),[message,setMessage]=useState('');
 const board=useRef<HTMLDivElement|null>(null),drag=useRef<{i:number;pointerId:number;px:number;py:number;x:number;y:number;w:number;h:number}|null>(null);
 useEffect(()=>{let alive=true;fetch(asset('engine.wasm')).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(bytes=>WebAssembly.instantiate(bytes,{})).then(r=>{const e=r.instance.exports as unknown as Engine;if(e.version()!==0x524f4d)throw Error();e.reset();if(alive)setEngine(e)}).catch(()=>{if(alive)setMessage('The shape changer could not load. Moving, turning and colour still work.')});return()=>{alive=false}},[]);
 const update=(i:number,patch:Partial<Shape>)=>setItems(a=>a.map((s,n)=>n===i?{...s,...patch}:s));
 const reset=()=>{engine?.reset();setItems(initial.map(i=>({...i})));setSelected(0);setMessage('Reset.')};
 const changeShape=(i:number)=>{if(items[i].kind!=='letter'||!engine)return;update(i,{variant:engine.impulse(i)});setMessage('Letter changed.')};
 const start=(e:ReactPointerEvent<HTMLButtonElement>,i:number)=>{const r=board.current?.getBoundingClientRect();if(!r||drag.current)return;e.preventDefault();e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);setSelected(i);drag.current={i,pointerId:e.pointerId,px:e.clientX,py:e.clientY,x:items[i].x,y:items[i].y,w:r.width,h:r.height}};
 const move=(e:ReactPointerEvent)=>{const d=drag.current;if(!d||d.pointerId!==e.pointerId)return;update(d.i,{x:Math.max(12,Math.min(88,d.x+(e.clientX-d.px)/d.w*100)),y:Math.max(12,Math.min(88,d.y+(e.clientY-d.py)/d.h*100))})};
 const key=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{const s=items[i],step=e.shiftKey?8:2;const dirs:Record<string,[number,number]>={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};setSelected(i);if(dirs[e.key]){e.preventDefault();const[x,y]=dirs[e.key];update(i,{x:Math.max(12,Math.min(88,s.x+x)),y:Math.max(12,Math.min(88,s.y+y))})}else if(e.key.toLowerCase()==='q'||e.key.toLowerCase()==='e'){e.preventDefault();update(i,{angle:turnAngle(s.angle+(e.key.toLowerCase()==='q'?-15:15))})}else if(e.key==='Enter'){e.preventDefault();changeShape(i)}};
 const s=items[selected];
 return <div className={'play-workshop '+(mini?'mini-workshop':'')}>
  {!mini&&<div className="play-intro"><p>Drag an object. Turn it. Give it another colour.</p><details><summary>Keyboard controls</summary><p>Focus an object. Arrow keys move it; Shift moves farther. Q and E turn it. Enter changes a letter’s shape. The controls below work with a keyboard too.</p></details></div>}
  <div className="play-board" ref={board} onPointerMove={move} onPointerUp={e=>{if(drag.current?.pointerId===e.pointerId)drag.current=null}} onPointerCancel={e=>{if(drag.current?.pointerId===e.pointerId)drag.current=null}} aria-label="Moveable objects">
   {items.map((s,i)=><button key={s.name} className={'play-piece '+(selected===i?'is-selected':'')} aria-label={'Move '+(s.kind==='letter'?'letter ':'')+s.name} aria-pressed={selected===i} onPointerDown={e=>start(e,i)} onLostPointerCapture={e=>{if(drag.current?.pointerId===e.pointerId)drag.current=null}} onFocus={()=>setSelected(i)} onKeyDown={e=>key(e,i)} onClick={()=>setSelected(i)} style={{left:s.x+'%',top:s.y+'%',transform:`translate(-50%,-50%) rotate(${s.angle}deg)`,color:s.color}}>{s.kind==='letter'?<span className={'toy-letter toy-letter-'+i} aria-hidden="true">{glyphs[i][s.variant]}</span>:<Toy kind={s.kind}/>}</button>)}
   <span className="board-crease" aria-hidden="true"/>
  </div>
  <div className="play-controls">
   {!mini&&<label>Object<select value={selected} onChange={e=>setSelected(Number(e.target.value))}>{items.map((s,i)=><option key={s.name} value={i}>{s.name}</option>)}</select></label>}
   <div className="colour-palette" role="group" aria-label="Quick colours">{colours.map((colour,i)=><button type="button" key={colour} aria-label={'Colour '+['brick','ochre','blue','sage','mauve','chalk'][i]} aria-pressed={s.color===colour} style={{background:colour}} onClick={()=>update(selected,{color:colour})}/>)}</div>
   <label className="colour-control">Colour<input type="color" value={s.color} aria-label="Object colour" onInput={e=>update(selected,{color:e.currentTarget.value})} onChange={e=>update(selected,{color:e.target.value})}/></label>
   {mini?<button type="button" onClick={()=>update(selected,{angle:turnAngle(s.angle+30)})}>Turn</button>:<label className="rotation-control">Rotation <output>{Math.round(s.angle)}°</output><input type="range" min="-180" max="180" value={s.angle} aria-label="Object rotation" onChange={e=>update(selected,{angle:Number(e.target.value)})}/></label>}
   {!mini&&<button type="button" disabled={s.kind!=='letter'||!engine} onClick={()=>changeShape(selected)}>Change shape</button>}
   <button type="button" onClick={reset}>Reset</button>
  </div><span className="sr-only" role="status">{message}</span>
 </div>
}
