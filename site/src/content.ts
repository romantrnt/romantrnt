import {asset} from './assets';
export const page=(path='')=>`${import.meta.env.BASE_URL}${path.replace(/^\//,'')}`;
export const sections=[
 {key:'folder',name:'Folder',icon:'folder',line:'Images, films and loose files.'},
 {key:'posts',name:'Posts',icon:'posts',line:'Three things, written down.'},
 {key:'about',name:'About',icon:'about',line:'Roman. A few things I make.'},
 {key:'contacts',name:'Contacts',icon:'contacts',line:'Find me elsewhere.'},
 {key:'playground',name:'Playground',icon:'playground',line:'Move things. Make a mess.'}
] as const;
export const contacts=[{name:'GitHub',handle:'romantrnt',url:'https://github.com/romantrnt'},{name:'LinkedIn',handle:'romantrnt',url:'https://www.linkedin.com/in/romantrnt/'}];
export const topics=[
 {slug:'seven-keys',title:'A phone with seven keys',category:'Physical things',icon:'phone.png',lede:'Two ways into the same conversation.',paragraphs:[
  'MISHKA is a Russian-speaking voice phone for a children’s clinic. Lift the handset and it introduces itself. Speak, press one of seven illuminated keys, play a game or ask for a story.',
  'The interesting part is the overlap. A spoken answer and a button press enter the same activity. The lights show which controls matter at that moment, while the handset carries the conversation.',
  'The operator follows the session on a separate screen. The Python runtime keeps the session state and controls the hardware; speech recognition supplies a transcript, then the session decides what it means. Recorded prompts and synthesized replies use the same playback path.',
  'The public browser version shows the phone and operator interfaces. The actual handset switch and physical lights belong to the installation. MISHKA was shown at MedTravelExpo 2026.'
 ],sources:[{label:'MISHKA',url:'https://github.com/romantrnt/mishka-s2s'},{label:'Phone interface',url:'https://romantrnt.github.io/mishka-s2s/docs/expo/'}]},
 {slug:'windows-in-a-headset',title:'Windows, somewhere else',category:'Screens',icon:'tux.png',lede:'A Linux desktop gets a different place to sit.',paragraphs:[
  'metuxa puts a Linux desktop inside a Quest. Sharing starts in a GTK app on the computer; the headset opens the stream as a resizable window in Horizon Home.',
  'There are two interfaces because the two devices have different jobs. The computer chooses what to capture and which input to allow. The headset pairs with it, opens the panels and decides how to arrange them.',
  'The connection is direct over the local network. Up to three panels can carry a physical screen and supported virtual displays. Video and system sound travel to the headset; input is view-only by default and can be enabled separately.',
  'Not every desktop offers the same capture and input permissions. Application-window capture, virtual displays and remote control depend on the desktop’s portal and compositor. The app’s controls work within those limits.'
 ],sources:[{label:'metuxa',url:'https://github.com/romantrnt/metuxa'},{label:'Public releases',url:'https://github.com/romantrnt/metuxa/releases'}]},
 {slug:'same-moment',title:'Different screens. Same moment.',category:'Together',icon:'pop.png',lede:'A watch room has more to share than a link.',paragraphs:[
  'wwatcher combines synchronized video playback, chat and voice in a shared room. Browser, desktop and Android clients meet in the same place.',
  'A room invitation is enough to join. The host can restrict shared playback controls, and each listener keeps control of their own volume and participant mute. One person’s local mix does not have to become everyone else’s.',
  'The current native clients use separate interfaces: Android screens on a phone, Qt Quick on desktop and the web interface in a browser. The player and chat remain in place while settings are open.',
  'Autoplay is still a local browser decision. If playback is blocked, a local play prompt lets that viewer catch up with the room instead of restarting the film for everyone.'
 ],sources:[{label:'wwatcher',url:'https://github.com/romantrnt/wwatcher'},{label:'Public releases',url:'https://github.com/romantrnt/wwatcher/releases'}]}
];
export type FileKind='image'|'video'|'text';
export type ArchiveFile={id:string;name:string;directory:string;kind:FileKind;asset:string;caption:string;source:string;bytes?:number};
export const archiveFiles:ArchiveFile[]=[
 {id:'depot',name:'warehouse.webp',directory:'Pictures/Places',kind:'image',asset:'depot.webp',caption:'The warehouse plate from this site.',source:'https://github.com/romantrnt/romantrnt/tree/personal-site-pages/site'},
 {id:'panel',name:'metuxa-control-panel.png',directory:'Pictures/Interfaces',kind:'image',asset:'archive/control-panel.png',caption:'The public metuxa control panel, with sharing stopped.',source:'https://github.com/romantrnt/metuxa/blob/main/docs/assets/control-panel.png'},
 {id:'poster',name:'mixed-media-still.webp',directory:'Pictures/Film',kind:'image',asset:'project-field-poster.webp',caption:'A frame from the mixed-media loop.',source:'https://github.com/romantrnt/romantrnt/tree/personal-site-pages/site/public/assets'},
 {id:'film',name:'mixed-media-loop.mp4',directory:'Films',kind:'video',asset:'project-field.mp4',caption:'The approved silent loop. 5.4 seconds.',source:'https://github.com/romantrnt/romantrnt/tree/personal-site-pages/site/public/assets'},
 ...[{id:'phone',name:'MISHKA',repo:'mishka-s2s'},{id:'tux',name:'metuxa',repo:'metuxa'},{id:'pop',name:'wwatcher',repo:'wwatcher'},{id:'zip',name:'ZipSearch',repo:'zipsearch'},{id:'koala',name:'Koala Neutral',repo:'koala-clash-neutral'}].map(f=>({id:f.id,name:f.id+'.png',directory:'Objects',kind:'image' as const,asset:f.id+'.png',caption:f.name+' — the public project icon.',source:'https://github.com/romantrnt/'+f.repo})),
 {id:'clerk',name:'clerk.svg',directory:'Objects',kind:'image',asset:'archive/clerk.svg',caption:'The warehouse clerk, exported from the site’s original SVG.',source:'https://github.com/romantrnt/romantrnt/tree/personal-site-pages/site/src'},
 {id:'phone-note',name:'MISHKA.txt',directory:'Notes',kind:'text',asset:'archive/MISHKA.txt',caption:'An excerpt from the public MISHKA README.',source:'https://github.com/romantrnt/mishka-s2s'},
 {id:'windows-note',name:'metuxa.txt',directory:'Notes',kind:'text',asset:'archive/metuxa.txt',caption:'An excerpt from the public metuxa README.',source:'https://github.com/romantrnt/metuxa'},
 {id:'room-note',name:'wwatcher.txt',directory:'Notes',kind:'text',asset:'archive/wwatcher.txt',caption:'An excerpt from the public wwatcher README.',source:'https://github.com/romantrnt/wwatcher'}
];
export const fileURL=(f:ArchiveFile)=>asset(f.asset);
export const folderURL=(directory='',file='')=>page('folder/')+(directory||file?'?'+new URLSearchParams({...directory?{path:directory}:{},...file?{file}:{}}).toString():'');
