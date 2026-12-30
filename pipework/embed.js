/*! Pipework · GPL-3.0-only · © 2026 Pipework contributors. See credits.txt and pipework-source.zip. */
// Load this ES module on the containing page. The host owns all input until Play.
const base=new URL('./',import.meta.url)
const channel='pipework/player/1'
const lesson=n=>/^[1-9]$/.test(String(n))?Number(n):1
const link=n=>new URL('?level='+lesson(n),base).href
const modeOK=m=>m==='auto'||m==='light'||m==='dark'

class PipeworkPlayer extends HTMLElement {
  static observedAttributes=['theme','resolved-theme']
  attributeChangedCallback(){
    if(!this.syncTheme||this.syncQueued)return
    // Attribute pairs can change together in a host render.
    this.syncQueued=true
    queueMicrotask(()=>{this.syncQueued=false;this.syncTheme?.()})
  }
  connectedCallback(){
    if(this.controller)return
    this.controller=new AbortController()
    const {signal}=this.controller
    const root=this.shadowRoot??this.attachShadow({mode:'open'})
    root.innerHTML=`
      <link rel="stylesheet">
      <section aria-label="Pipework">
        <header>
          <strong>Pipework</strong>
          <span id="keys">Esc to exit</span>
          <a aria-label="Open standalone" title="Open this lesson from the start in standalone mode">Open standalone<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12l8-8M4 4h8v8"/></svg></a>
          <div id="entry">
            <button type="button" id="toggle" aria-controls="editor" disabled>Loading</button>
            <label id="hint" for="toggle"></label>
          </div>
        </header>
        <iframe id="editor" title="Pipework graph editor" tabindex="-1" aria-hidden="true" inert loading="lazy" allow="fullscreen 'none'"></iframe>
      </section>`
    root.querySelector('link').href=new URL('embed.css',base).href
    const frame=root.querySelector('iframe'),toggle=root.querySelector('button'),open=root.querySelector('a')
    const header=root.querySelector('header')
    const hint=root.querySelector('#hint')
    const initial=lesson(this.getAttribute('level'))
    open.href=link(initial)
    const tell=(type,data)=>frame.contentWindow?.postMessage({channel,type,...data},location.origin)
    const media=matchMedia('(prefers-color-scheme: dark)')
    let ready=false
    const playing=()=>this.hasAttribute('active')
    const control=(label,disabled=false)=>{
      toggle.disabled=disabled
      toggle.textContent=label
      toggle.toggleAttribute('data-play',label==='Play')
      toggle.setAttribute('aria-label',label)
      if(label==='Play')toggle.setAttribute('aria-describedby','hint')
      else toggle.removeAttribute('aria-describedby')
    }
    this.syncTheme=()=>{
      const mode=this.getAttribute('theme')
      if(!modeOK(mode))return
      const resolved=this.getAttribute('resolved-theme')??(mode==='auto'?(media.matches?'dark':'light'):mode)
      if((resolved!=='light'&&resolved!=='dark')||(mode!=='auto'&&mode!==resolved))return
      Object.assign(frame.dataset,{pwTheme:mode,pwResolved:resolved})
      if(ready)tell('pipework:theme',{mode,resolved})
      else frame.dataset.pwScheme=resolved
    }
    media.addEventListener('change',()=>{if(!this.hasAttribute('resolved-theme'))this.syncTheme()},{signal})
    // The host controls share the editor's tab strip. Reserve their exact
    // measured width, including text zoom, without reflowing the graph.
    const reserve=()=>{
      const doc=frame.contentDocument?.documentElement
      if(!doc||header.hidden)return
      const width=Math.ceil(header.getBoundingClientRect().width)
      if(width)doc.style.setProperty('--pw-dock',width+'px')
    }
    this.sizer=new ResizeObserver(reserve)
    this.sizer.observe(header)
    const start=()=>{
      ready=false
      this.removeAttribute('active')
      control('Loading',true)
      this.syncTheme()
      frame.src=link(initial)+'&embed=1'
    }
    const park=(focus=false)=>{
      if(!playing())return
      this.removeAttribute('active')
      tell('park')
      if(focus)toggle.focus({preventScroll:true})
      frame.inert=true
      frame.tabIndex=-1
      frame.setAttribute('aria-hidden','true')
      toggle.removeAttribute('aria-keyshortcuts')
      hint.textContent='Resume this graph.'
      control('Play')
    }
    const retry=()=>{
      park()
      ready=false
      control('Retry')
    }
    // If even local.js is unavailable there is no guest to send an error.
    frame.addEventListener('load',()=>{
      reserve()
      const doc=frame.contentDocument?.documentElement
      if(doc?.hasAttribute('data-pw-failed')){
        doc.dataset.pwEmbedded='true'
        retry()
      }
    },{signal})
    frame.addEventListener('pipework-exit',()=>park(true),{signal})
    toggle.addEventListener('click',()=>{
      if(toggle.textContent==='Retry'){start();return}
      if(playing()){park(true);return}
      // Only a deliberate Play can bring a partially visible board into view.
      this.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
      this.setAttribute('active','')
      toggle.setAttribute('aria-keyshortcuts','Escape')
      control('Exit')
      frame.inert=false
      frame.tabIndex=0
      frame.removeAttribute('aria-hidden')
      frame.focus({preventScroll:true})
      tell('play')
    },{signal})
    window.addEventListener('message',e=>{
      if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.channel!==channel)return
      const {type,level}=e.data
      if(type==='error'){retry();return}
      if(type==='pipework:theme-request'){
        const {mode}=e.data
        if(ready&&playing()&&modeOK(mode)){
          this.dispatchEvent(new CustomEvent(type,{detail:{mode},bubbles:true,composed:true}))
        }
        return
      }
      if(!Number.isInteger(level)||level<1||level>9)return
      if(type==='ready'){
        park()
        ready=true
        header.parentElement.classList.toggle('legacy',e.data.dock!==true)
        hint.textContent=e.data.quiet===true?'Attacks off. Enable in Pause.':'Press Play to squash bugs.'
        control('Play')
        reserve()
        this.syncTheme()
      }
      if(type==='level'||type==='ready')open.href=link(level)
    },{signal})
    document.addEventListener('keydown',e=>{
      if(playing()&&e.key==='Escape'){
        e.preventDefault()
        park(true)
      }
    },{signal})
    const outside=e=>{if(!e.composedPath().includes(this))park()}
    document.addEventListener('pointerdown',outside,{capture:true,passive:true,signal})
    document.addEventListener('focusin',outside,{capture:true,signal})
    // Let CSS handle the invitation. Do not wake the parked graph or keep
    // an animation running when the button scrolls off screen.
    let visible=false
    const invite=()=>toggle.toggleAttribute('data-visible',visible&&!document.hidden)
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)park(root.activeElement===frame)
      invite()
    },{signal})
    window.addEventListener('pagehide',()=>park(),{signal})
    this.observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.target===toggle){visible=entry.isIntersecting;invite()}
        else if(!entry.isIntersecting)park(root.activeElement===frame)
      }
    })
    this.observer.observe(frame)
    this.observer.observe(toggle)
    if(base.origin===location.origin)start()
    else control('Unavailable',true)
  }
  disconnectedCallback(){
    this.controller?.abort()
    this.controller=null
    this.syncTheme=null
    this.sizer?.disconnect()
    this.observer?.disconnect()
  }
}
if(!customElements.get('pipework-player'))customElements.define('pipework-player',PipeworkPlayer)
