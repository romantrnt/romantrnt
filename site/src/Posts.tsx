import {useState} from 'react';
import {asset} from './assets';
import {page,topics,folderURL} from './content';
import {TrafficLights} from './TrafficLights';
export function PostsPage(){
 const [category,setCategory]=useState('All');const shown=topics.filter(t=>category==='All'||t.category===category);
 return <main className="inner-page posts-page"><div className="page-heading"><h1>Posts</h1><p>A phone, a headset, a shared room. Notes on how they work.</p></div>
 <section className="forum mac-surface" aria-label="Topics"><div className="window-title"><TrafficLights/><span className="window-name">Posts</span></div><div className="forum-toolbar"><span>Topics</span><label>Category <select value={category} onChange={e=>setCategory(e.target.value)}>{['All',...new Set(topics.map(t=>t.category))].map(c=><option key={c}>{c}</option>)}</select></label></div><div className="forum-column-head"><span>Topic</span><span>Category</span></div><ol className="topic-list">{shown.map(t=><li key={t.slug}><a href={page('posts/'+t.slug+'/')}><img src={asset(t.icon)} alt=""/><div><h2>{t.title}</h2><p>{t.lede}</p></div><span>{t.category}</span></a></li>)}</ol></section>
 <a className="forum-loose-note" href={folderURL('Notes')}>The files behind the stories live in Folder.</a></main>
}
export function ThreadPage({slug}:{slug:string}){
 const topic=topics.find(t=>t.slug===slug);if(!topic)return <main className="inner-page"><h1>Topic not found</h1><a href={page('posts/')}>Back to Posts</a></main>;
 return <main className="inner-page thread-page"><nav className="thread-trail" aria-label="Post"><a href={page('posts/')}>Posts</a><span> / {topic.category}</span></nav><article className="thread-paper"><div className="thread-icon"><img src={asset(topic.icon)} alt=""/></div><h1>{topic.title}</h1><p className="thread-lede">{topic.lede}</p><div className="thread-copy">{topic.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div><aside className="thread-sources"><h2>Project files</h2>{topic.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}</aside></article><a className="back-to-topics" href={page('posts/')}>Back to topics</a></main>
}
