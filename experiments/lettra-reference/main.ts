import './style.css'

const sections = [...document.querySelectorAll<HTMLElement>('[data-stop]')]
const frames = [...document.querySelectorAll<HTMLElement>('.frame')]
const clips = [...document.querySelectorAll<HTMLVideoElement>('.frame video')]
const markers = [...document.querySelectorAll<HTMLAnchorElement>('.markers a')]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const footer = document.querySelector<HTMLElement>('footer')!
const ink = document.querySelector<HTMLElement>('.interaction h2')!
const paper = document.querySelector<HTMLElement>('.paper-stage')!
const canvas = document.querySelector<HTMLCanvasElement>('#ripples')!
const landscapeLayer = document.querySelector<HTMLElement>('#landscape')!
const ctx = canvas.getContext('2d')!
const bound = (n:number) => Math.max(0, Math.min(1,n))
const unit = (a:number,b:number,x:number) => bound((x-a)/(b-a))
const smooth = (x:number) => x*x*(3-2*x)
const waves: {x:number,y:number,at:number}[] = []
const pointer = {x:0,y:0}
let lastWave = 0
let selected = -1
let current = window.scrollY
let previous = 0
let topPositions:number[] = []
let footerTop = 0
let finale: {draw(progress:number,time:number):void} | undefined
let requestedFinale = false
let landscape: Awaited<ReturnType<typeof import('./landscape').createLandscape>> | undefined
let landscapeFailed = false
let paperLayoutWidth = 1
let raf = 0

void import('./landscape')
  .then(module=>module.createLandscape(clips[2]))
  .then(view=>{landscape=view;document.body.dataset.camera='live';wake()})
  .catch(error=>{landscapeFailed=true;console.warn('Lettra landscape:',error);wake()})

document.body.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" width="0" height="0" style="position:absolute"><filter id="ink-distortion" x="-15%" y="-20%" width="130%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".021 .055" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="8" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`)
const distort = document.querySelector('#ink-distortion feDisplacementMap')!

function measure(){
  topPositions=sections.map(section=>section.offsetTop)
  footerTop=footer.offsetTop
  paperLayoutWidth=paper.offsetWidth||1
  const dpr=Math.min(devicePixelRatio,1.5)
  canvas.width=Math.round(innerWidth*dpr)
  canvas.height=Math.round(innerHeight*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  wake()
}
function playActive(index:number){
  if(selected===index)return
  selected=index
  document.body.dataset.scene=String(index)
  markers.forEach((marker,i)=>{
    if(i===index)marker.setAttribute('aria-current','location')
    else marker.removeAttribute('aria-current')
  })
}
function drawRipples(now:number){
  ctx.clearRect(0,0,innerWidth,innerHeight)
  while(waves.length && now-waves[0].at>2200)waves.shift()
  for(const {x,y,at} of waves){
    const age=(now-at)/1000, radius=age*170
    for(let i=0;i<3;i++){
      const ring=radius-i*15
      if(ring<0)continue
      ctx.beginPath()
      ctx.ellipse(x,y,ring,ring*.88,0,0,Math.PI*2)
      ctx.strokeStyle='rgba(211,255,156,'+(Math.exp(-age*2)*(.65-i*.13))+')'
      ctx.lineWidth=1.5
      ctx.stroke()
    }
  }
  distort.setAttribute('scale',String(reduced.matches?3:5+Math.sin(now*.0014)*2+waves.length*2.5))
}

function tick(now:number){
  raf=0
  const dt=previous?Math.min(.06,(now-previous)/1000):.016
  previous=now
  current=reduced.matches?scrollY:current+(scrollY-current)*(1-Math.exp(-dt*10))
  const tracks=topPositions.slice(1).map((top,i)=>{
    const span=innerHeight*([1.20,1.08,1.44,.62][i])
    return unit(top-span,top,current+1)
  })
  const transitions=tracks.map(smooth)
  const index=transitions.filter(value=>value>=.5).length
  playActive(index)
  const ending=current>footerTop-innerHeight*.53
  document.body.dataset.footer=String(ending)
  const landscapeVisible=Boolean(landscape&&transitions[3]<1)
  landscapeLayer.style.visibility=landscapeVisible?'visible':'hidden'
  if(landscape&&landscapeVisible){
    const journey=reduced.matches?Math.min(3,index):tracks[0]+tracks[1]+tracks[2]
    const reading=landscape.draw(journey, reduced.matches?0:now/1000,pointer,reduced.matches)
    landscapeLayer.dataset.journey=journey.toFixed(4)
    const scale=Math.min(1,reading.width/paperLayoutWidth)
    paper.style.setProperty('--paper-x',`${reading.x}px`)
    paper.style.setProperty('--paper-y',`${reading.y}px`)
    paper.style.setProperty('--paper-scale',String(scale))
    paper.style.setProperty('--paper-opacity',String(reading.visible?1-transitions[3]:0))
    paper.dataset.visible=String(reading.visible&&transitions[3]<.99)
    paper.dataset.controls=String(journey>=2.97&&transitions[3]===0)
  }else if(landscape){
    paper.dataset.visible='false'
    paper.dataset.controls='false'
  }
  frames.forEach((frame,i)=>{
    const incoming=i===0?1:transitions[i-1]
    const outgoing=i===frames.length-1?0:transitions[i]
    const opacity=i===0?+(transitions[0]<1):incoming
    frame.style.opacity=String(opacity)
    frame.style.visibility=incoming>0&&outgoing<1?'visible':'hidden'
    const movement=reduced.matches?0:Math.sin(Math.PI*Math.max(incoming===1?0:incoming,outgoing))
    const pointerX=reduced.matches?0:pointer.x*5
    const pointerY=reduced.matches?0:pointer.y*4
    frame.style.transform=i===frames.length-1||landscapeVisible?'none':`translate3d(${pointerX}px,${pointerY+movement*29}px,0) scale(${1.018+movement*.18})`
    const clip=clips[i]
    if(!clip)return
    const surfaceInUse=landscapeVisible&&i===2&&transitions[1]>.07
    const fallbackInUse=(!landscapeVisible||landscapeFailed)&&incoming>0&&outgoing<1
    if((surfaceInUse||fallbackInUse)&&!reduced.matches&&!document.hidden){
      if(clip.paused&&clip.readyState!==0)void clip.play().catch(()=>{})
      else if(clip.paused&&clip.preload==='none'){clip.preload='auto';void clip.play().catch(()=>{})}
    }else if(!clip.paused)clip.pause()
  })
  const pondTime=unit(topPositions[2],topPositions[3],current)
  ink.style.transform=`translateY(${reduced.matches?0:pondTime*9}px)`
  canvas.style.visibility=index===2?'visible':'hidden'
  if(index===2||waves.length)drawRipples(now)
  document.body.style.setProperty('--leaf-y',`${reduced.matches?0:pointer.x*16+Math.sin(now*.0009)*8}deg`)
  if(!requestedFinale&&current>topPositions[3]-innerHeight){
    requestedFinale=true
    void import('./finale').then(module=>module.createFinale()).then(view=>{finale=view;wake()}).catch(error=>console.warn('Lettra finale:',error))
  }
  if(index>=3&&finale){
    const progress=unit(topPositions[4]-innerHeight*.62,footerTop-innerHeight*.23,current)
    finale.draw(progress,reduced.matches?0:now/1000)
  }
  if(!reduced.matches&&!document.hidden)wake()
}
function wake(){
  if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)
}
window.addEventListener('scroll',wake,{passive:true})
window.addEventListener('resize',measure)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)clips.forEach(clip=>clip.pause())
  previous=0
  wake()
})
reduced.addEventListener('change',wake)
window.addEventListener('pointermove',event=>{
  pointer.x=event.clientX/innerWidth*2-1
  pointer.y=event.clientY/innerHeight*2-1
  if(selected!==2||reduced.matches||event.target instanceof Element&&event.target.closest('button,a,dialog'))return
  const now=performance.now()
  if(now-lastWave<95)return
  lastWave=now
  waves.push({x:event.clientX,y:event.clientY,at:now})
},{passive:true})
measure()

const toggle = document.querySelector<HTMLButtonElement>('#menu-toggle')!
const menu = document.querySelector<HTMLElement>('#menu')!
function menuOpen(open:boolean){
  menu.hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
}
toggle.addEventListener('click',()=>menuOpen(menu.hidden))
menu.addEventListener('click',event=>{if(event.target instanceof Element&&event.target.closest('a'))menuOpen(false)})
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){menuOpen(false);toggle.focus()}})

const panels:Record<string,[string,string]> = {
  perspective:['From every angle','In front of the leaves, behind them, in between: your type lives in the scene.'],
  interaction:['Make it respond.','Move over the pond to see how typography can react to input inside a scene.'],
  sheet:['Lost page','A sheet floats on the pond, set by Lettra in several weights and italics. Type on it, select words, change their weight.']
}
const dialog = document.querySelector<HTMLDialogElement>('#details')!
for(const button of document.querySelectorAll<HTMLButtonElement>('[data-panel]')){
  button.addEventListener('click',()=>{
    const [title,text]=panels[button.dataset.panel!]
    dialog.querySelector('h2')!.textContent=title
    dialog.querySelector('p')!.textContent=text
    dialog.showModal()
  })
}
dialog.querySelector('button')!.addEventListener('click',()=>dialog.close())

const editor = document.querySelector<HTMLElement>('#paper-text')!
const edit = document.querySelector<HTMLButtonElement>('#edit')!
edit.addEventListener('click',()=>{
  const editing=editor.contentEditable!=='true'
  editor.contentEditable=String(editing)
  edit.textContent=editing?'Done':'Edit'
  edit.setAttribute('aria-pressed',String(editing))
  if(editing)editor.focus()
})
for(const mode of ['bold','italic']){
  const button=document.querySelector<HTMLButtonElement>('#'+mode)!
  button.addEventListener('pointerdown',event=>event.preventDefault())
  button.addEventListener('click',()=>{
    if(editor.contentEditable==='true'){
      editor.focus()
      document.execCommand(mode)
    }
  })
}
const copy = document.querySelector<HTMLButtonElement>('#copy')!
const copyStatus = document.querySelector<HTMLOutputElement>('#copy-status')!
copy.addEventListener('click',async()=>{
  const command=document.querySelector('code')!
  try{
    await navigator.clipboard.writeText(command.textContent!)
    copyStatus.textContent='Copied'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(command)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
    copyStatus.textContent='Command selected'
  }
  window.setTimeout(()=>{copyStatus.textContent=''},2000)
})
