import type {Frame,makeStage} from './stage'

// A single outstanding drawing request keeps slow GPUs from replaying stale frames.
export function makeView(art:HTMLElement,onVisible:()=>void){
 const poster=art.querySelector('img')!
 const state:Frame={zone:0,seconds:0,turn:0,width:1,height:1,density:1}
 let worker:Worker|undefined
 let stage:ReturnType<typeof makeStage>
 let canvas=document.createElement('canvas')
 let surface:HTMLCanvasElement|undefined
 let output:CanvasRenderingContext2D|undefined
 let sent=false,dirty=false,closed=false
 let visible=-1
 let timer=0

 function painted(zone:number){
  if(zone!==state.zone)return
  visible=zone
  if(!art.classList.contains('live')){
   clearTimeout(timer)
   art.classList.add('live')
   onVisible()
  }
 }
 function request(){
  if(closed)return
  state.density=devicePixelRatio
  if(stage&&surface&&output){
   try{
    stage.draw(state)
    // Copy in the same frame, before WebKit clears the WebGL back buffer.
    // Only the 2D canvas participates in the moving CSS layer.
    if(canvas.width!==surface.width||canvas.height!==surface.height){
     canvas.width=surface.width
     canvas.height=surface.height
     output.globalCompositeOperation='copy'
    }
    output.drawImage(surface,0,0)
    painted(state.zone)
   }catch{usePosters()}
  }else if(worker){
   if(sent){dirty=true;return}
   sent=true
   dirty=false
   worker.postMessage(state)
  }
 }
 function measure(){
  state.width=Math.max(1,art.clientWidth)
  state.height=Math.max(1,art.clientHeight)
  state.density=devicePixelRatio
 }
 function preview(index:number){
  const url='/tour/zone-'+(index+1)+'.webp'
  if(poster.getAttribute('src')!==url)poster.src=url
  poster.decode().then(()=>{
   if(closed||index!==state.zone||art.classList.contains('live'))return
   visible=index
   onVisible()
  }).catch(()=>{if(poster.getAttribute('src')===url)poster.removeAttribute('src')})
 }
 function stop(){
  clearTimeout(timer)
  if(worker){
   worker.onmessage=worker.onerror=null
   worker.terminate()
   worker=undefined
  }
  surface?.removeEventListener('webglcontextlost',usePosters)
  stage?.dispose()
  stage=undefined
  surface=undefined
  output=undefined
  canvas.remove()
  art.classList.remove('live')
 }
 function usePosters(){
  stop()
  if(!closed)preview(state.zone)
 }
 // Some desktop engines expose WebGL 2 only to a regular page canvas.
 async function renderOnPage(){
  stop()
  if(closed)return
  if(visible!==state.zone)preview(state.zone)
  try{
   const {makeStage}=await import('./stage')
   if(closed)return
   // A canvas transferred to a worker cannot be reused on the main thread.
   surface=document.createElement('canvas')
   stage=makeStage(surface,1200000)
   if(!stage)return
   canvas=document.createElement('canvas')
   output=canvas.getContext('2d')??undefined
   if(!output){usePosters();return}
   surface.addEventListener('webglcontextlost',usePosters)
   art.append(canvas)
   measure()
   request()
   // Spread shader and texture preparation over the first five-second hold.
   let next=1
   function warm(){
    if(!stage||next>3)return
    try{stage.prepare(next++)}catch{return}
    timer=window.setTimeout(warm,800)
   }
   timer=window.setTimeout(warm,800)
  }catch{usePosters()}
 }
 const observer=new ResizeObserver(()=>{
  measure()
  request()
 })
 function checkDisplay(){
  if(state.density!==devicePixelRatio)request()
 }
 observer.observe(art)
 window.addEventListener('resize',checkDisplay)
 preview(0)
 try{
  if(canvas.transferControlToOffscreen){
   const offscreen=canvas.transferControlToOffscreen()
   worker=new Worker(new URL('./renderer.worker.ts',import.meta.url),{type:'module'})
   worker.onerror=renderOnPage
   worker.onmessage=({data}:MessageEvent<number|'fallback'>)=>{
    if(data==='fallback'){renderOnPage();return}
    sent=false
    painted(data)
    if(dirty)request()
   }
   art.append(canvas)
   measure()
   sent=true
   worker.postMessage({...state,canvas:offscreen},[offscreen])
   timer=window.setTimeout(renderOnPage,5000)
  }else renderOnPage()
 }catch{renderOnPage()}
 function draw(zone:number,seconds:number,turn:number){
  if(state.zone!==zone){
   state.zone=zone
   measure()
   if(!art.classList.contains('live'))preview(zone)
  }
  state.seconds=seconds
  state.turn=turn
  art.style.transform='translate3d('+turn*6+'%,0,0)'
  if(!art.classList.contains('live'))poster.style.transform=turn?'scale('+(1-Math.abs(turn)*.16)+')':''
  request()
 }
 function dispose(){
  closed=true
  observer.disconnect()
  window.removeEventListener('resize',checkDisplay)
  stop()
 }
 return {draw,dispose,showing:(zone:number)=>zone===visible}
}
