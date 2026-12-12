import {asset} from './assets';
import {sections,topics,page,folderURL} from './content';
import {ContactLinks} from './Chrome';
import {Playground} from './Playground';
export function SectionPreview({selected}:{selected:number}){
 const s=sections[selected];return <div className={'section-preview preview-'+s.key}><h2>{s.name}</h2>
 {s.key==='folder'&&<div className="preview-files"><a href={folderURL('Pictures/Places','depot')}><img src={asset('depot.webp')} alt=""/><span>warehouse.webp</span></a><a href={folderURL('Pictures/Interfaces','panel')}><img src={asset('archive/control-panel.png')} alt=""/><span>metuxa-control-panel.png</span></a><a href={folderURL('Films','film')}><img src={asset('project-field-poster.webp')} alt=""/><span>mixed-media-loop.mp4</span></a></div>}
 {s.key==='posts'&&<ul className="preview-topics">{topics.slice(0,2).map(t=><li key={t.slug}><a href={page('posts/'+t.slug+'/')}>{t.title}</a><span>{t.category}</span></li>)}</ul>}
 {s.key==='about'&&<><p className="preview-about">Roman / romantrnt. Software for a handset, a headset and a shared room.</p><div className="preview-objects">{['phone','tux','pop'].map(f=><img key={f} src={asset(f+'.png')} alt=""/>)}</div></>}
 {s.key==='contacts'&&<ContactLinks/>}
 {s.key==='playground'&&<Playground mini/>}
 <div className="project-links preview-entry"><a href={page(s.key+'/')}>Open {s.name}</a></div></div>
}
