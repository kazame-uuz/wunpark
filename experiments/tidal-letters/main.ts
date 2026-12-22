import * as T from 'three'
import './style.css'
import { garden, signalTower, tidalPool } from './scenes'

const root=document.documentElement
const world=document.querySelector<HTMLElement>('#world')!
const chapters=[...document.querySelectorAll<HTMLElement>('.chapter')]
const links=[...document.querySelectorAll<HTMLAnchorElement>('.mast nav a')]
const advance=document.querySelector<HTMLAnchorElement>('.advance')!
const input=document.querySelector<HTMLInputElement>('#ink')!
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const ease=(a:number,b:number,x:number)=>T.MathUtils.smoothstep(x,a,b)
let active=-1
let target=0
let current=0
let last=0
let raf=0
let invalidate=()=>{}
let offsets:number[]=[]
let viewportWidth=1
let viewportHeight=1

function readScroll(){
  const y=window.scrollY
  const next=offsets.findIndex(top=>top>y)
  target=next<0?chapters.length-1:next===0?0:next-1+(y-offsets[next-1])/(offsets[next]-offsets[next-1])
  const index=Math.round(target)
  if(index!==active){
    active=index
    root.dataset.chapter=String(index)
    links.forEach((link,i)=>i===index?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
    advance.href='#'+chapters[Math.min(index+1,chapters.length-1)].id
    advance.querySelector('span')!.textContent=index===0?'Scroll to explore':'Next chapter'
  }
  root.style.setProperty('--progress',String(target/(chapters.length-1)))
  invalidate()
}

function measure(){
  viewportWidth=innerWidth; viewportHeight=innerHeight
  offsets=chapters.map(section=>section.offsetTop)
  readScroll()
}
window.addEventListener('scroll',readScroll,{passive:true})
window.addEventListener('resize',measure)
measure()

function createExperience(){
  let renderer:T.WebGLRenderer
  try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}
  catch{root.classList.add('no-webgl');return}
  root.classList.remove('no-webgl')
  world.append(renderer.domElement)
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.22

  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(44,1,.1,85)
  const sun=new T.DirectionalLight(0xffdfbb,3.45)
  sun.position.set(-4,10,7)
  const rim=new T.DirectionalLight(0xffaf79,2.2)
  rim.position.set(5,4,-8)
  scene.add(sun,rim,new T.HemisphereLight(0xffe2ce,0x51746c,1.5))
  const plants=garden(), pool=tidalPool(), tower=signalTower()
  const exhibits=[plants,pool,tower]
  const spacing=15
  exhibits.forEach(({group},index)=>{group.position.x=index*spacing;scene.add(group)})
  const pointer=new T.Vector2(), parallax=new T.Vector2()
  const ray=new T.Raycaster()
  const focus=new T.Vector3(), eye=new T.Vector3()
  const cams=[[2.3,5.1,11.6],[.05,11.7,6.5],[3.9,5.2,12.1]]
  let width=0,height=0
  let time=0

  function frame(now:number){
    raf=0
    const dt=last?Math.min(.05,(now-last)/1000):0
    last=now
    if(motion.matches){
      current=Math.round(target)
      parallax.set(0,0)
    }else{
      current=T.MathUtils.damp(current,target,9,dt)
      parallax.lerp(pointer,1-Math.exp(-dt*3.3))
      time+=dt
    }

    if(width!==viewportWidth||height!==viewportHeight){
      width=viewportWidth;height=viewportHeight
      camera.aspect=width/Math.max(1,height)
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2600000/(width*height))))
      renderer.setSize(width,height,false)
    }
    const from=Math.min(1,Math.floor(current))
    const blend=ease(.08,.92,current-from)
    const between=Math.sin(Math.PI*blend)
    const x=(from+blend)*spacing
    const wide=camera.aspect>1.05
    const depth=wide?1:1.32
    const [ax,ay,az]=cams[from], [bx,by,bz]=cams[from+1]
    eye.set(x+T.MathUtils.lerp(ax,bx,blend)+parallax.x*.47,
      T.MathUtils.lerp(ay,by,blend)+parallax.y*.27+between*1.2,
      T.MathUtils.lerp(az,bz,blend)*depth-between*2.2)
    focus.set(x-(wide?1.95:0),wide?1.25:-1.45,0)
    camera.position.copy(eye)
    camera.lookAt(focus)
    exhibits.forEach(({group,animate},i)=>{
      group.visible=Math.abs(i-current)<1.16
      if(group.visible)animate(time)
    })
    // The close pass briefly veils the canvas at the chapter boundary.
    renderer.domElement.style.opacity=String(1-.58*between**4)
    renderer.render(scene,camera)
    if(!motion.matches&&!document.hidden)raf=requestAnimationFrame(frame)
  }

  invalidate=()=>{
    if(!raf&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}
  }
  pool.write(input.value)
  input.addEventListener('input',()=>{pool.write(input.value.trim());invalidate()})
  document.querySelector('#pulse')!.addEventListener('click',()=>{pool.ripple(new T.Vector2(.5,.55));invalidate()})
  window.addEventListener('pointermove',event=>{
    pointer.set(event.clientX/viewportWidth*2-1,1-event.clientY/viewportHeight*2)
  },{passive:true})
  window.addEventListener('pointerdown',event=>{
    if(active!==1||Math.abs(current-1)>.25||event.target instanceof Element&&event.target.closest('button,input,a,label'))return
    ray.setFromCamera(new T.Vector2(event.clientX/viewportWidth*2-1,1-event.clientY/viewportHeight*2),camera)
    const uv=ray.intersectObject(pool.surface)[0]?.uv
    if(uv){pool.ripple(uv);invalidate()}
  })
  function resume(){
    cancelAnimationFrame(raf);raf=0
    invalidate()
  }
  motion.addEventListener('change',resume)
  document.addEventListener('visibilitychange',resume)
  renderer.domElement.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    cancelAnimationFrame(raf);raf=0
    invalidate=()=>{}
    root.classList.add('no-webgl')
  })
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    invalidate=()=>{if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
    root.classList.remove('no-webgl')
    resume()
  })
  current=target
  invalidate()
}
createExperience()
