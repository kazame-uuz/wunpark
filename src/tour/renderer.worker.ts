/// <reference lib="webworker" />
import typeface from '@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2?url'
import {makeStage,type Frame} from './stage'

const scope=self as unknown as DedicatedWorkerGlobalScope
let stage:ReturnType<typeof makeStage>
let timer=0

function fallback(){
 scope.postMessage('fallback')
}
function warm(index:number){
 if(index>3||!stage)return
 timer=scope.setTimeout(()=>{
  try{stage?.prepare(index)}catch{return}
  warm(index+1)
 },400)
}

scope.onmessage=async({data}:MessageEvent<Frame & {canvas?:OffscreenCanvas}>)=>{
 try{
  if(data.canvas){
   const font=new FontFace('Barlow Condensed','url('+typeface+')',{weight:'800'})
   try{scope.fonts.add(await font.load())}catch{/* The local fallback font also fits the panels. */}
   data.canvas.addEventListener('webglcontextlost',fallback)
   stage=makeStage(data.canvas)
   warm(1)
  }
  if(!stage){fallback();return}
  stage.draw(data)
  scope.postMessage(data.zone)
 }catch{
  scope.clearTimeout(timer)
  stage?.dispose()
  fallback()
 }
}
