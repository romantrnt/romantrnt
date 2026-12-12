import {useEffect,useRef,useState} from 'react';
import {asset} from './assets';
import {sections,page} from './content';
import {LoadingDither} from './LoadingDither';
import film from './media.json';
export function PortalField({reduced}:{reduced:boolean}){
 const video=useRef<HTMLVideoElement|null>(null);const[ready,setReady]=useState(false);
 useEffect(()=>{const el=video.current;if(!el)return;const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!reduced)void el.play().catch(()=>{});else el.pause()},{threshold:.05});observer.observe(el);return()=>observer.disconnect()},[reduced]);
 return <section className="project-field portal-field" aria-label="Explore"><video className="field-film" ref={video} src={asset(film.video)} poster={asset(film.poster)} muted loop playsInline preload="metadata" onLoadedData={()=>setReady(true)} aria-hidden="true"/>{!ready&&!reduced&&<LoadingDither label="Loading the film" reduced={reduced}/>}<div className="field-heading"><h2>Things to open.</h2></div><div className="field-objects">{sections.map((s,i)=><a className={'field-object portal-object field-object-'+i} href={page(s.key+'/')} key={s.key}><img src={asset('portal-'+s.icon+'.svg')} alt=""/><span className="field-name">{s.name}</span><span className="field-description">{s.line}</span></a>)}</div></section>
}
