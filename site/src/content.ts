import folderIcon from './icons/folder.svg';
import postsIcon from './icons/posts.svg';
import aboutIcon from './icons/about.svg';
import contactsIcon from './icons/contacts.svg';
import playgroundIcon from './icons/playground.svg';
import {asset} from './assets';
export const page=(path='')=>`${import.meta.env.BASE_URL}${path.replace(/^\//,'')}`;
export const sections=[
 {key:'folder',name:'Folder',icon:folderIcon,line:'Images, films and loose files.'},
 {key:'posts',name:'Posts',icon:postsIcon,line:'Stories from things I make.'},
 {key:'about',name:'About',icon:aboutIcon,line:'Roman. A few things I make.'},
 {key:'contacts',name:'Contacts',icon:contactsIcon,line:'Find me elsewhere.'},
 {key:'playground',name:'Playground',icon:playgroundIcon,line:'Move things. Make a mess.'}
] as const;
export const contacts=[{name:'GitHub',handle:'romantrnt',url:'https://github.com/romantrnt'},{name:'LinkedIn',handle:'romantrnt',url:'https://www.linkedin.com/in/romantrnt/'}];
export {default as topics} from './topics.json';
export type FileKind='image'|'video'|'text';
export type ArchiveFile={id:string;name:string;directory:string;kind:FileKind;asset:string;caption:string;source:string;bytes?:number};
export const archiveFiles:ArchiveFile[]=[
 {id:'depot',name:'warehouse.webp',directory:'Pictures/Places',kind:'image',asset:'depot.webp',caption:'The warehouse plate from this site.',source:'https://github.com/romantrnt/romantrnt/tree/personal-site-pages/site'},
 {id:'panel',name:'metuxa-control-panel.png',directory:'Pictures/Interfaces',kind:'image',asset:'archive/control-panel.png',caption:'The public metuxa control panel, with sharing stopped.',source:'https://github.com/romantrnt/metuxa/blob/main/docs/assets/control-panel.png'},
 {id:'poster',name:'mixed-media-still.webp',directory:'Pictures/Film',kind:'image',asset:'project-field-poster.webp',caption:'A frame from the mixed-media loop.',source:'https://github.com/romantrnt/romantrnt/tree/personal-site-pages/site/public/assets'},
 {id:'film',name:'mixed-media-loop.mp4',directory:'Films',kind:'video',asset:'project-field.mp4',caption:'Silent mixed-media loop. 5.4 seconds.',source:'https://github.com/romantrnt/romantrnt/tree/personal-site-pages/site/public/assets'},
 ...[{id:'phone',name:'MISHKA',repo:'mishka-s2s'},{id:'tux',name:'metuxa',repo:'metuxa'},{id:'pop',name:'wwatcher',repo:'wwatcher'},{id:'zip',name:'ZipSearch',repo:'zipsearch'},{id:'koala',name:'Koala Neutral',repo:'koala-clash-neutral'}].map(f=>({id:f.id,name:f.id+'.png',directory:'Objects',kind:'image' as const,asset:f.id+'.png',caption:f.name+' — the public project icon.',source:'https://github.com/romantrnt/'+f.repo})),
 {id:'clerk',name:'clerk.svg',directory:'Objects',kind:'image',asset:'archive/clerk.svg',caption:'The warehouse clerk, exported from the site’s original SVG.',source:'https://github.com/romantrnt/romantrnt/tree/personal-site-pages/site/src'},
 {id:'phone-note',name:'MISHKA.txt',directory:'Notes',kind:'text',asset:'archive/MISHKA.txt',caption:'An excerpt from the public MISHKA README.',source:'https://github.com/romantrnt/mishka-s2s'},
 {id:'windows-note',name:'metuxa.txt',directory:'Notes',kind:'text',asset:'archive/metuxa.txt',caption:'An excerpt from the public metuxa README.',source:'https://github.com/romantrnt/metuxa'},
 {id:'room-note',name:'wwatcher.txt',directory:'Notes',kind:'text',asset:'archive/wwatcher.txt',caption:'An excerpt from the public wwatcher README.',source:'https://github.com/romantrnt/wwatcher'}
];
export const fileURL=(f:ArchiveFile)=>asset(f.asset);
export const folderURL=(directory='',file='')=>page('folder/')+(directory||file?'?'+new URLSearchParams({...directory?{path:directory}:{},...file?{file}:{}}).toString():'');
