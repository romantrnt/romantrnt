import {useEffect,useState} from 'react';
export function useTheme(){
 const [night,setNight]=useState(()=>{try{const saved=localStorage.getItem('roman-theme');if(saved)return saved==='dark'}catch{}return matchMedia('(prefers-color-scheme:dark)').matches});
 useEffect(()=>{document.documentElement.dataset.theme=night?'dark':'light';document.documentElement.style.colorScheme=night?'dark':'light';try{localStorage.setItem('roman-theme',night?'dark':'light')}catch{}},[night]);
 return {night,setNight};
}
