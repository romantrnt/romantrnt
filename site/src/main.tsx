import React,{useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Depot} from './Depot';
import {Header,Footer} from './Chrome';
import {useTheme} from './theme';
import {FolderPage} from './Folder';
import {PostsPage,ThreadPage} from './Posts';
import {AboutPage,ContactsPage} from './AboutContacts';
import {Playground} from './Playground';
import {page} from './content';
import './style.css';
import './refinements.css';
import './site-theme.css';
import './portal.css';
function App(){
 const {night,setNight}=useTheme();
 const base=import.meta.env.BASE_URL;
 const route=decodeURIComponent(location.pathname).slice(base.length).replace(/(^|\/)index\.html$/,'').replace(/^\/|\/$/g,'');
 const section=route.split('/')[0];
 useEffect(()=>{document.title=(section?section[0].toUpperCase()+section.slice(1)+' — Roman':'Roman — Objects out of place')},[section]);
 const content=route===''?<Depot night={night}/>:route==='folder'?<FolderPage/>:route==='posts'?<PostsPage/>:route.startsWith('posts/')?<ThreadPage slug={route.split('/')[1]}/>:route==='about'?<AboutPage/>:route==='contacts'?<ContactsPage/>:route==='playground'?<main className="inner-page playground-page"><div className="page-heading"><h1>Playground</h1><p>Move, turn, recolour.</p></div><Playground/></main>:<main className="inner-page"><h1>Nothing here.</h1><a href={page()}>Back to the warehouse</a></main>;
 return <div className={'app '+(night?'night':'')}><a className="skip" href="#page-content">Skip to content</a><Header night={night} toggle={()=>setNight(!night)} current={section}/><div id="page-content">{content}</div><Footer/></div>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
