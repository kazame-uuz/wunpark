import '@fontsource/barlow-condensed/latin-900-italic.css'
import '@fontsource-variable/space-grotesk'
import './style.css'
import * as T from 'three/webgpu'
import { createText, loadFont, loadFontTexture, wipe } from 'lettra/three'
import { buildJourney } from './worlds'

const layers=document.querySelector<HTMLElement>('.screen')!
const stage=document.querySelector<HTMLElement>('#scene')!
const flash=document.querySelector<HTMLElement>('#portal-light')!
const percent=document.querySelector<HTMLElement>('#percent')!
const message=document.querySelector<HTMLElement>('#scroll-message')!
const chapters=[...document.querySelectorAll<HTMLElement>('.chapter')]
const route=[...document.querySelectorAll<HTMLAnchorElement>('.route a')]
const summary=document.querySelector<HTMLElement>('#summary')!
const launchField=document.querySelector<HTMLElement>('#launch-field')!
const launchControls=document.querySelector<HTMLElement>('#launch-controls')!
const fireButton=document.querySelector<HTMLButtonElement>('#fire')!
const hold=[0,.60,.165,.20,.405]
let launchReady=false
let fireRequested=false
let cancelFlight=false
let guideVisited=false

function showLaunch(visible:boolean) {
  if(launchReady===visible) return
  launchReady=visible
  launchControls.hidden=!visible
  launchField.hidden=!visible
}

function jumpTop(element:HTMLElement){
  const bar=document.querySelector<HTMLElement>('body > header')
  return Math.max(0,element.offsetTop-(bar?.offsetHeight??0))
}

function openSummary(record=true) {
  summary.hidden=false
  guideVisited=true
  document.body.classList.add('summary-open')
  showLaunch(false)
  if(record && location.hash!=='#summary') {
    history.replaceState({...history.state,riftReturnY:scrollY},'')
    history.pushState(null,'','#summary')
  }
  scrollTo({top:jumpTop(summary),behavior:'instant'})
  document.getElementById('summary-title')!.focus({preventScroll:true})
}
if(location.hash==='#summary') {
  summary.hidden=false
  requestAnimationFrame(()=>{openSummary(false);measure()})
}
for(const id of ['skip-range','fallback-summary']) document.getElementById(id)!.addEventListener('click',()=>{openSummary();measure()})
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const small=matchMedia('(max-width: 680px)')
const clamp=(v:number)=>T.MathUtils.clamp(v,0,1)
const ease=(a:number,b:number,v:number)=>T.MathUtils.smoothstep(v,a,b)
const ids=['skyway','overdrive','clockwork','alley']
let stops:number[]=[]
let goal=0
let chapter=0
let lastDisplayed=-1
let lastPercent=-1
let shownCaption=-1
let enabled=false

function currentScroll() {
  const y=scrollY
  if(!summary.hidden && y<=summary.offsetTop-innerHeight-1 && guideVisited) {
    closeSummary()
    return
  }
  const inGuide=!summary.hidden&&y>=jumpTop(summary)-3
  if(inGuide) guideVisited=true
  document.body.classList.toggle('summary-open',inGuide)
  chapter=0
  while(chapter+1<hold.length&&y>=stops[chapter+1]-2) chapter++
  const section=clamp((y-stops[chapter])/Math.max(1,stops[chapter+1]-stops[chapter]))
  const from=chapter===1?.27:0
  const stop=hold[chapter]
  const local=section<.15
    ? T.MathUtils.lerp(from,stop,ease(0,.15,section))
    : T.MathUtils.lerp(stop,1,ease(.41,1,section))
  goal=chapter===0 ? section*.27 : chapter<=1 ? local : chapter-1+local
  if(chapter>0&&!enabled) setCaption(chapter)
}

function setCaption(caption:number) {
  if(caption===shownCaption) return
  chapters[shownCaption]?.classList.remove('is-captioned')
  chapters[caption]?.classList.add('is-captioned')
  shownCaption=caption
}
function measure() {
  stops=chapters.filter(section=>section!==summary).map(section=>section.offsetTop)
  stops.push(summary.hidden?document.documentElement.scrollHeight-innerHeight:jumpTop(summary)-innerHeight)
  currentScroll()
}

function setHud(world:number,p:number) {
  if (lastDisplayed!==world) {
    layers.dataset.world=ids[world]
    lastDisplayed=world
  }
  const active=world===0 && p<.26 ? -1 : world
  route.forEach((link,i)=>{
    if(i===active && !link.hasAttribute('aria-current')) link.setAttribute('aria-current','location')
    if(i!==active && link.hasAttribute('aria-current')) link.removeAttribute('aria-current')
  })
  const value=Math.round(100*(world+p)/4)
  if(value===lastPercent) return
  lastPercent=value
  percent.textContent=String(value).padStart(2,'0')+'%'
  document.documentElement.style.setProperty('--complete',value+'%')
  message.textContent=world===3&&p>=.72?'Launch the light shot':'Scroll to ride'
}

function closeSummary() {
  guideVisited=false
  summary.hidden=true
  document.body.classList.remove('summary-open')
  cancelFlight=true
  measure()
}
function seek(target:HTMLElement,restoredScroll?:number) {
  cancelFlight=true
  showLaunch(false)
  if(target===summary) {
    openSummary(false)
    measure()
    return
  }
  const leavingGuide=!summary.hidden
  if(leavingGuide) closeSummary()
  const instant=motion.matches||leavingGuide||restoredScroll!==undefined
  scrollTo({top:restoredScroll??target.offsetTop,behavior:instant?'instant':'smooth'})
  if(instant) currentScroll()
}
history.scrollRestoration='manual'
document.addEventListener('click',event=>{
  const link=(event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
  if(!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const section=chapters.find(it=>'#'+it.id===link.hash)
  if(!section) return
  event.preventDefault()
  if(location.hash!==link.hash) history.pushState(null,'',link.hash)
  seek(section)
})
window.addEventListener('popstate',event=>{
  const restored=typeof event.state?.riftReturnY==='number'?event.state.riftReturnY:undefined
  seek(chapters.find(section=>'#'+section.id===location.hash)??chapters[0],restored)
})
window.addEventListener('resize',measure)

window.addEventListener('scroll',()=>{
  currentScroll()
  if(!enabled) setHud(Math.min(3,Math.floor(goal)),goal-Math.min(3,Math.floor(goal)))
},{passive:true})
measure()
setHud(Math.min(3,Math.floor(goal)),goal-Math.min(3,Math.floor(goal)))

async function run() {
  const renderer=new T.WebGPURenderer({
    antialias:true,alpha:true,
    // Keep the verified WebGL 2 backend as the default for the venue page.
    forceWebGL:!new URLSearchParams(location.search).has('webgpu')||!navigator.gpu,
  })
  await renderer.init()
  renderer.setClearColor(0x000000,0)
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.10
  renderer.domElement.dataset.backend=renderer.backend.constructor.name
  stage.append(renderer.domElement)

  const camera=new T.PerspectiveCamera(51,1,.06,165)
  function resize() {
    const {clientWidth:w,clientHeight:h}=stage
    if(!w||!h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.55,Math.sqrt(1_800_000/(w*h))))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.fov=small.matches?65:51
    camera.updateProjectionMatrix()
  }
  resize()
  new ResizeObserver(resize).observe(stage)
  const worlds=buildJourney()
  const signGroups=await (async()=>{
    try {
      const atlas=import.meta.env.BASE_URL+'time-rift/fonts/rift-800'
      const [font,map]=await Promise.all([loadFont(atlas+'.json'),loadFontTexture(atlas+'.png')])
      return worlds.map(({scene,signs})=> signs.map(sign=>{
        const effect=wipe({band:.20})
        const text=createText({
          font,map,text:sign.title,layout:{align:'center',letterSpacing:1.7},
          geometry:{anchor:'ink-center'},
          material:{fill:sign.fill??'#fff4a6',effect},
        })
        effect.uniforms.wipeIn.value=0
        text.mesh.position.copy(sign.at)
        text.mesh.scale.setScalar(sign.scale)
        text.mesh.rotation.y=sign.yaw??0
        // Lettra shares the renderer's Three.js peer at runtime. Its declarations
        // can resolve the older ambient Three.js types from the parent app.
        scene.add(text.mesh as unknown as T.Object3D)
        return {text,effect,sign}
      }))
    } catch(error) {
      console.warn('Time Rift lettering:',error)
      return []
    }
  })()

  const initialIndex=Math.min(3,Math.floor(goal))
  worlds[initialIndex].pose(goal-initialIndex,0,camera)
  await renderer.compileAsync(worlds[initialIndex].scene,camera)

  let elapsed=0
  let previous=0
  let firstFrame:number|undefined
  let current=goal
  const reducedStops=[.025,...hold.slice(1)]
  const range=worlds[3].range!
  let flightAt:number|undefined
  let revealAt:number|undefined
  const flightLength=motion.matches?530:2200
  const requestLaunch=()=>{fireRequested=launchReady}
  launchField.addEventListener('click',requestLaunch)
  fireButton.addEventListener('click',requestLaunch)
  enabled=true
  document.body.classList.add('live')
  await renderer.setAnimationLoop(now=>{
    firstFrame??=now
    const age=(now-firstFrame)/1000
    const dt=previous?Math.min(.1,(now-previous)/1000):0
    previous=now
    if(document.hidden) return
    if(flightAt!==undefined&&goal<3.68) cancelFlight=true
    if(cancelFlight) {
      cancelFlight=false
      flightAt=undefined
      revealAt=undefined
      fireRequested=false
      range.reset()
      flash.classList.remove('firing')
    }
    if(document.body.classList.contains('summary-open')) {
      if(revealAt!==undefined) {
        const fade=clamp((now-revealAt)/650)
        flash.style.opacity=String(1-fade)
        if(fade>=1) {revealAt=undefined;flash.classList.remove('firing')}
      } else flash.style.opacity='0'
      return
    }
    if(!motion.matches) elapsed+=dt
    current=motion.matches||Math.abs(current-goal)<.001 ? goal : T.MathUtils.damp(current,goal,8,dt)
    const index=flightAt===undefined?Math.min(3,Math.floor(current)):3
    const raw=flightAt===undefined?clamp(current-index):.86
    const ready=index===3&&raw>=.72
    const p=ready?.86:motion.matches?reducedStops[chapter]??.84:raw
    const captionIndex=index===0?(p>=.26?1:0):index+1
    setCaption(flightAt===undefined&&captionIndex>0&&Math.abs(p-hold[captionIndex])<.018?captionIndex:-1)
    showLaunch(ready&&flightAt===undefined)
    const w=worlds[index]
    w.pose(p,motion.matches?0:elapsed,camera)
    if(small.matches) {
      // Keep the road below the opening title on a portrait screen.
      if(index===0) camera.rotateX(.15*(1-ease(.04,.30,p)))
    }
    signGroups[index]?.forEach(({text,effect,sign})=>{
      const [start,end]=sign.show
      effect.uniforms.wipeIn.value=motion.matches?1:start===0?Math.max(ease(.06,.85,age),ease(0,.12,p)):ease(start-.05,start+.11,p)
      effect.uniforms.wipeOut.value=motion.matches?0:ease(end-.05,end+.03,p)
      text.mesh.visible=motion.matches || (p>=start-.055 && p<=end+.035)
      if(sign.yaw===undefined) text.mesh.quaternion.copy(camera.quaternion)
    })
    if(fireRequested) {
      fireRequested=false
      if(launchReady) {
        range.launch(camera)
        flightAt=now
        showLaunch(false)
        flash.classList.add('firing')
      }
    }
    if(flightAt!==undefined) {
      const shot=clamp((now-flightAt)/flightLength)
      if(!motion.matches) range.fly(shot,camera)
      flash.style.opacity=String(ease(.84,1,shot))
      renderer.render(w.scene,camera)
      if(shot>=1) {
        flightAt=undefined
        revealAt=now
        range.reset()
        openSummary()
        measure()
      }
      return
    }
    const exit=index<3 ? ease(index===2?.94:.955,1,raw) : 0
    const entry=index>0 ? 1-ease(0,.048,raw) : 0
    flash.style.opacity=motion.matches?'0':String(Math.max(exit,entry)*ease(.0005,.018,Math.abs(goal-current))*.99)
    setHud(index,raw)
    renderer.render(w.scene,camera)
    if(!stage.dataset.rendered) stage.dataset.rendered='true'
  })
}
run().catch(error=>{
  enabled=false
  document.querySelector<HTMLElement>('.scene-warning')!.hidden=false
  console.warn('Time Rift renderer:',error)
})
