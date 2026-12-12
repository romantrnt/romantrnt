import {useEffect,useRef,useState} from 'react';
import type {KeyboardEvent,PointerEvent as ReactPointerEvent} from 'react';
import {asset} from './assets';
import {glyphs,letterInk} from './letter-forms';
type Shape={name:string;x:number;y:number;angle:number;color:string;variant:number;painted:boolean};
type Engine={reset:()=>void;impulse:(i:number)=>number;variant_count:()=>number;version:()=>number};
const colours=['#bb493b','#c9b47e','#4d76ac','#819c87','#a16a81','#ddddcd'];
const initial:Shape[]='ROMAN'.split('').map((name,i)=>({name,x:[17,43,69,32,75][i],y:[35,44,28,76,75][i],angle:[-9,12,-8,9,-12][i],color:['#dcd8cc','#bb493b','#acb8c4','#c9b47e','#4d76ac'][i],variant:0,painted:false}));
const turnAngle=(a:number)=>((a+180)%360+360)%360-180;
export function Playground({mini=false}:{mini?:boolean}){
 const[items,setItems]=useState(()=>initial.map(i=>({...i}))),[selected,setSelected]=useState(0),[engine,setEngine]=useState<Engine|null>(null),[message,setMessage]=useState('');
 const board=useRef<HTMLDivElement|null>(null),drag=useRef<{i:number;pointerId:number;px:number;py:number;x:number;y:number;w:number;h:number}|null>(null);
 useEffect(()=>{let alive=true;fetch(asset('engine.wasm')).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(bytes=>WebAssembly.instantiate(bytes,{})).then(r=>{const e=r.instance.exports as unknown as Engine;if(e.version()!==0x524f4d||e.variant_count()!==12)throw Error();e.reset();if(alive)setEngine(e)}).catch(()=>{if(alive)setMessage('The letter changer could not load.')});return()=>{alive=false}},[]);
 const update=(i:number,patch:Partial<Shape>)=>setItems(a=>a.map((s,n)=>n===i?{...s,...patch}:s));
 const reset=()=>{engine?.reset();setItems(initial.map(i=>({...i})));setSelected(0);setMessage('Reset.')};
 const changeShape=(i:number)=>{if(!engine)return;update(i,{variant:engine.impulse(i)});setMessage('Letter changed.')};
 const paint=(colour:string)=>update(selected,{color:colour,painted:true});
 const start=(e:ReactPointerEvent<HTMLButtonElement>,i:number)=>{const r=board.current?.getBoundingClientRect();if(!r||drag.current)return;e.preventDefault();e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);setSelected(i);drag.current={i,pointerId:e.pointerId,px:e.clientX,py:e.clientY,x:items[i].x,y:items[i].y,w:r.width,h:r.height}};
 const move=(e:ReactPointerEvent)=>{const d=drag.current;if(!d||d.pointerId!==e.pointerId)return;update(d.i,{x:Math.max(12,Math.min(88,d.x+(e.clientX-d.px)/d.w*100)),y:Math.max(15,Math.min(85,d.y+(e.clientY-d.py)/d.h*100))})};
 const key=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{const s=items[i],step=e.shiftKey?8:2;const dirs:Record<string,[number,number]>={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};setSelected(i);if(dirs[e.key]){e.preventDefault();const[x,y]=dirs[e.key];update(i,{x:Math.max(12,Math.min(88,s.x+x)),y:Math.max(15,Math.min(85,s.y+y))})}else if(e.key.toLowerCase()==='q'||e.key.toLowerCase()==='e'){e.preventDefault();update(i,{angle:turnAngle(s.angle+(e.key.toLowerCase()==='q'?-15:15))})}else if(e.key==='Enter'){e.preventDefault();changeShape(i)}};
 const s=items[selected];return <div className={'play-workshop '+(mini?'mini-workshop':'')}>
 {!mini&&<div className="play-sign"><h1>Playground</h1><p>Drag a letter. Paint it. Pull the lever.</p><details><summary>Keyboard controls</summary><p>Tab to a letter. Arrows move it; Shift moves farther. Q/E turn it. Enter changes its shape.</p></details></div>}
 <div className="play-board" ref={board} onPointerMove={move} onPointerUp={e=>{if(drag.current?.pointerId===e.pointerId)drag.current=null}} onPointerCancel={e=>{if(drag.current?.pointerId===e.pointerId)drag.current=null}} aria-label="Moveable letters">
 <div className="floor-markings" aria-hidden="true"/>{items.map((s,i)=><button key={s.name} className={`play-piece letter letter-${i} state-${s.variant} ${s.painted?'is-painted':''} ${selected===i?'is-selected':''}`} aria-label={'Move letter '+s.name} aria-pressed={selected===i} onPointerDown={e=>start(e,i)} onLostPointerCapture={e=>{if(drag.current?.pointerId===e.pointerId)drag.current=null}} onFocus={()=>setSelected(i)} onKeyDown={e=>key(e,i)} onClick={()=>setSelected(i)} style={{...letterInk(i,s.variant),...(s.painted?{'--ink':s.color,'--ink-light':`color-mix(in srgb,${s.color},white 55%)`,'--ink-shadow':`color-mix(in srgb,${s.color},black 55%)`}:{}),left:s.x+'%',top:s.y+'%',transform:`translate(-50%,-50%) rotate(${s.angle}deg)`} as React.CSSProperties}><span aria-hidden="true">{glyphs[i][s.variant]}</span></button>)}
 </div>
 <div className="play-tools">
 <div className="paint-cans" role="group" aria-label="Quick colours">{colours.map((colour,i)=><button type="button" key={colour} aria-label={'Colour '+['brick','ochre','blue','sage','mauve','chalk'][i]} aria-pressed={s.painted&&s.color===colour} style={{'--paint':colour} as React.CSSProperties} onClick={()=>paint(colour)}><i/><span aria-hidden="true"/></button>)}<label className="mix-can"><span>Mix</span><input type="color" aria-label="Object colour" value={s.color} onInput={e=>paint(e.currentTarget.value)} onChange={e=>paint(e.target.value)}/></label></div>
 <div className="turn-tools"><span className="selected-letter">{s.name}</span><button type="button" aria-label="Turn left" onClick={()=>update(selected,{angle:turnAngle(s.angle-15)})}>−15°</button><label><span className="sr-only">Object rotation</span><input type="range" min="-180" max="180" value={s.angle} aria-label="Object rotation" onChange={e=>update(selected,{angle:Number(e.target.value)})}/><output>{s.angle}°</output></label><button type="button" aria-label="Turn right" onClick={()=>update(selected,{angle:turnAngle(s.angle+15)})}>+15°</button></div>
 <button className="shape-lever" type="button" disabled={!engine} onClick={()=>changeShape(selected)}><i aria-hidden="true"/><span>Change shape</span></button><button className="play-reset" type="button" onClick={reset}>Reset</button>
 </div><span className="sr-only" role="status">{message}</span></div>
}
