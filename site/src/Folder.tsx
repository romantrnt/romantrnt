import {useEffect,useRef,useState} from 'react';
import {asset} from './assets';
import {archiveFiles,fileURL,folderURL,sections,type ArchiveFile} from './content';


function FileContents({file}:{file:ArchiveFile}){
 const [text,setText]=useState(''),[failed,setFailed]=useState(false);
 useEffect(()=>{let alive=true;setText('');setFailed(false);if(file.kind==='text')fetch(fileURL(file)).then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{if(alive)setText(t)}).catch(()=>{if(alive)setFailed(true)});return()=>{alive=false}},[file.id]);
 if(file.kind==='image')return <img className="file-image" src={fileURL(file)} alt={file.caption}/>;
 if(file.kind==='video')return <video className="file-video" src={fileURL(file)} poster={asset('project-field-poster.webp')} controls playsInline preload="metadata"/>;
 return failed?<p role="alert">This file could not be loaded. You can still open the original below.</p>:<pre className="file-text">{text||'Loading…'}</pre>;
}
function TextPrint({file}:{file:ArchiveFile}){const [text,setText]=useState('');useEffect(()=>{let alive=true;fetch(fileURL(file)).then(r=>r.text()).then(t=>{if(alive)setText(t.slice(0,520))});return()=>{alive=false}},[file.id]);return <span className="paper-excerpt">{text}</span>}
function PaperStack({files,onOpen}:{files:ArchiveFile[];onOpen:(f:ArchiveFile)=>void}){
 const [index,setIndex]=useState(0);const start=useRef(0),moved=useRef(false),pointer=useRef<number|null>(null),paper=useRef<HTMLButtonElement|null>(null);const f=files[index%Math.max(1,files.length)];
 useEffect(()=>{setIndex(0)},[files.map(f=>f.id).join('|')]);
 useEffect(()=>{if(!f||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const a=paper.current?.animate([{transform:'rotateY(-48deg) rotate(-7deg) translateX(-22px)',opacity:.65},{transform:'rotateY(0) rotate(5deg)',opacity:1}],{duration:360,easing:'ease-out'});return()=>a?.cancel()},[f?.id]);
 const turn=(step:number)=>setIndex(i=>(i+step+files.length)%Math.max(1,files.length));
 return <div className="folder-object-wrap"><div className="folder-object">
  <div className="folder-back" aria-hidden="true"/><div className="binder-ring ring-one" aria-hidden="true"/><div className="binder-ring ring-two" aria-hidden="true"/><div className="paper-shadow" aria-hidden="true"/>
  {f&&<button ref={paper} className="loose-paper" aria-label={'Open '+f.name} onPointerDown={e=>{start.current=e.clientX;moved.current=false;pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerCancel={()=>{pointer.current=null;moved.current=true}} onPointerUp={e=>{if(pointer.current!==e.pointerId)return;pointer.current=null;const dx=e.clientX-start.current;if(Math.abs(dx)>35){moved.current=true;turn(dx>0?-1:1)}}} onClick={()=>{if(moved.current){moved.current=false;return}onOpen(f)}} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}}}>
   <span className="paper-file-name">{f.name}</span>
   {f.kind==='image'?<img src={fileURL(f)} alt="" draggable="false"/>:f.kind==='video'?<img src={asset('project-field-poster.webp')} alt="" draggable="false"/>:<TextPrint file={f}/>}
  </button>}
  <div className="folder-front" aria-hidden="true"><span>LOOSE FILES</span><i/></div>
 </div><div className="paper-controls"><button onClick={()=>turn(-1)} disabled={files.length<2}>Previous sheet</button><span aria-live="polite">{f?`${index%files.length+1} / ${files.length}`:'Empty'}</span><button onClick={()=>turn(1)} disabled={files.length<2}>Next sheet</button></div><p className="paper-help">Flip a sheet, then open it. You can swipe the paper too.</p></div>
}
function readLocation(){const q=new URLSearchParams(location.search),file=q.get('file')||'';return {path:q.get('path')||archiveFiles.find(f=>f.id===file)?.directory||'',file}}
export function FolderPage(){
 const [where,setWhere]=useState(readLocation),[query,setQuery]=useState(''),[sort,setSort]=useState('original');const dialog=useRef<HTMLDialogElement|null>(null);
 useEffect(()=>{const pop=()=>{setWhere(readLocation());setQuery('')};addEventListener('popstate',pop);return()=>removeEventListener('popstate',pop)},[]);
 const navigate=(path:string,file='')=>{history.pushState(null,'',folderURL(path,file));setWhere({path,file});setQuery('')};
 const selected=archiveFiles.find(f=>f.id===where.file);
 useEffect(()=>{if(selected&&!dialog.current?.open)dialog.current?.showModal();if(!selected&&dialog.current?.open)dialog.current.close()},[selected?.id]);
 const close=()=>navigate(where.path);
 const prefix=where.path?where.path+'/':'';
 const directories=[...new Set(archiveFiles.filter(f=>f.directory.startsWith(prefix)&&f.directory!==where.path).map(f=>f.directory.slice(prefix.length).split('/')[0]))].sort();
 const direct=archiveFiles.filter(f=>!where.path||f.directory===where.path);
 const files=direct.filter(f=>f.name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==='original'?0:(sort==='kind'?a.kind.localeCompare(b.kind):0)||a.name.localeCompare(b.name));
 const sheets=(direct.length?files:archiveFiles.filter(f=>!where.path||f.directory.startsWith(prefix))).filter(f=>f.name.toLowerCase().includes(query.toLowerCase()));
 const crumbs=where.path.split('/').filter(Boolean);
 return <main className="inner-page folder-page"><div className="folder-spine"><h1>Folder</h1><span>romantrnt</span></div><div className="folder-workbench">
  <section className="file-browser" aria-label="Directory browser"><div className="index-tab">FILE INDEX</div>
   <nav className="breadcrumbs" aria-label="Folder path"><a href={folderURL()} onClick={e=>{e.preventDefault();navigate('')}}>Folder</a>{crumbs.map((c,i)=><span key={i}><span aria-hidden="true"> / </span><a href={folderURL(crumbs.slice(0,i+1).join('/'))} onClick={e=>{e.preventDefault();navigate(crumbs.slice(0,i+1).join('/'))}}>{c}</a></span>)}</nav>
   <div className="file-tools"><label><span className="sr-only">Find a file in this folder</span><input type="search" placeholder="Find a file" value={query} onChange={e=>setQuery(e.target.value)}/></label><label><span className="sr-only">Sort files</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="original">As placed</option><option value="name">Name</option><option value="kind">Kind</option></select></label></div>
   <div className="directory-entries">{directories.filter(d=>d.toLowerCase().includes(query.toLowerCase())).map(d=><a className="directory-row" key={d} href={folderURL(prefix+d)} onClick={e=>{e.preventDefault();navigate(prefix+d)}}><img src={sections[0].icon} alt=""/><strong>{d}</strong><span>Folder</span></a>)}
    {files.map(f=><a className="directory-row" key={f.id} href={folderURL(f.directory,f.id)} onClick={e=>{e.preventDefault();navigate(f.directory,f.id)}}><span className={'file-stamp stamp-'+f.kind} aria-hidden="true">{f.kind==='image'?'◧':f.kind==='video'?'▶':'≡'}</span><strong>{f.name}<small>{!where.path?f.directory: f.kind}</small></strong><span>{f.kind}</span></a>)}
    {!files.length&&!directories.some(d=>d.toLowerCase().includes(query.toLowerCase()))&&<p className="empty-directory">No files match.</p>}
   </div><div className="directory-status">{directories.length} {directories.length===1?'folder':'folders'} · {direct.length} {direct.length===1?'file':'files'}</div>
  </section>
  <PaperStack files={sheets} onOpen={f=>navigate(f.directory,f.id)}/>
 </div>
 <dialog className="file-viewer" ref={dialog} onCancel={e=>{e.preventDefault();close()}} aria-labelledby="file-viewer-title"><div className="lighttable-title"><span>{selected?.name}</span><button type="button" onClick={close} aria-label="Close file">Close</button></div>{selected&&<><h2 id="file-viewer-title" className="sr-only">{selected.name}</h2><div className="file-content"><FileContents file={selected}/></div><p className="file-caption">{selected.caption}</p><div className="file-actions"><a href={fileURL(selected)} download={selected.name}>Download</a><a href={selected.source} target="_blank" rel="noreferrer">Source</a><button onClick={close}>Close</button></div></>}</dialog>
 </main>
}
