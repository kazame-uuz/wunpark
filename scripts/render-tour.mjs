// Capture the site's own Three.js models for the initial paint and non-WebGL browsers.
// Run with a local Vite dev server. Set CHROME_PATH for non-standard installations.
import puppeteer from 'puppeteer-core'
import { mkdir,writeFile } from 'node:fs/promises'
const browser=await puppeteer.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
try{
 const page=await browser.newPage()
 await page.goto((process.env.SITE||'http://127.0.0.1:5173/')+'#main')
 const out=new URL('../public/tour/',import.meta.url)
 await mkdir(out,{recursive:true})
 const images=await page.evaluate(async()=>{
  const {makeStage}=await import('/src/tour/stage.ts')
  await document.fonts.ready
  const canvas=document.createElement('canvas')
  const stage=makeStage(canvas)
  if(!stage)throw Error('WebGL 2 is required to capture the tour')
  try{
   const results=[]
   for(let i=0;i<4;i++){
    const state={zone:i,width:1280,height:960,density:1,seconds:0,turn:0}
    stage.draw(state)
    stage.draw({...state,height:Math.round(state.width/stage.aspect)})
    results.push(canvas.toDataURL('image/webp',.86).split(',')[1])
   }
   return results
  }finally{stage.dispose()}
 })
 for(const [index,data] of images.entries()){
  const file='zone-'+(index+1)+'.webp'
  const bytes=Buffer.from(data,'base64')
  await writeFile(new URL(file,out),bytes)
  console.log(file,bytes.length)
 }
}finally{await browser.close()}
