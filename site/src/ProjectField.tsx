import {useEffect,useRef,useState} from 'react';
import {projects} from './projects';
import {asset} from './assets';
import {LoadingDither} from './LoadingDither';
import film from './media.json';

export function ProjectField({reduced,selected,onSelect}:{reduced:boolean;selected:number;onSelect:(i:number)=>void}){
 const dialog=useRef<HTMLDialogElement|null>(null),video=useRef<HTMLVideoElement|null>(null);
 const [ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{const el=video.current;if(!el)return;const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!reduced)void el.play().catch(()=>{});else el.pause()},{threshold:.05});observer.observe(el);return()=>observer.disconnect()},[reduced]);
 const p=projects[selected];
 return <section className="project-field" id="project-directory" aria-label="Public projects">
  {film.approved?<><video ref={video} className="field-film" src={asset(film.video)} poster={asset(film.poster)} muted loop playsInline preload="metadata" onLoadedData={()=>setReady(true)} onError={()=>setFailed(true)} aria-hidden="true"/>{!ready&&!failed&&!reduced&&<LoadingDither label="Loading the film" reduced={reduced}/>}</>:<div className="film-preparation" role="status">The new film is being prepared.</div>}
  <div className="field-heading"><span className="eyebrow">FIVE PUBLIC PROJECTS</span><h2>Out in the wild.</h2><p>Pick something up.</p></div>
  <div className="field-objects">{projects.map((p,i)=><article className={`field-object field-object-${i}`} key={p.repo}>
   <button onClick={()=>{onSelect(i);dialog.current?.showModal()}} aria-label={`Inspect ${p.name}`}><img src={asset(`${p.file}.png`)} alt=""/><span className="field-name">{p.name}</span><span className="field-description">{p.kind}</span></button>
   <a className="field-source" href={`https://github.com/romantrnt/${p.repo}`} target="_blank" rel="noreferrer">Source</a>
  </article>)}</div>
  <dialog className="inspector project-dialog" ref={dialog} aria-labelledby="project-dialog-title">
   <div className="window-title"><button className="dialog-close" type="button" onClick={()=>dialog.current?.close()} aria-label="Close project details"/><span className="window-name">Object Info</span><span className="mac-zoom" aria-hidden="true"/></div>
   <div className="inspector-body"><div className="project-meta">{p.tag}<span>PUBLIC SOURCE</span></div><h2 id="project-dialog-title">{p.name}</h2><p className="project-hook">{p.kind}</p><p className="project-description">{p.description}</p><div className="project-links"><a href={`https://github.com/romantrnt/${p.repo}`} target="_blank" rel="noreferrer">Open source</a><a href={p.demo} target="_blank" rel="noreferrer">{p.demoLabel}</a></div></div><div className="window-footer">{selected+1} of 5 objects recovered<span>by Roman</span></div>
  </dialog>
 </section>
}
