export function startPortal(){
 const canvas=document.querySelector('canvas')!
 const ctx=canvas.getContext('2d')!
 const ring=canvas.parentElement!
 const control=document.querySelector<HTMLButtonElement>('#motion')!
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const lens=ring.querySelector<HTMLElement>('.lens')!
 const images=[lens.querySelector('img')!]
 images[0].classList.add('current')
 for(const [file,alt] of [['5','Hyper-Train Platform'],['3','Transfer station'],['2','Showtime lounge']]){
  const img=new Image()
  img.src='/images/'+file+'.webp'
  img.alt=alt
  img.setAttribute('aria-hidden','true')
  lens.append(img)
  images.push(img)
 }
 const track=document.querySelector<HTMLElement>('.track b')!
 const gallery=document.querySelector<HTMLElement>('.view')!
 const modal=document.querySelector('dialog')!
 let slide=0,elapsed=0
 const duration=5500
 function change(step:number){
  slide=(slide+step+images.length)%images.length
  images.forEach((img,n)=>{
   img.classList.toggle('current',slide===n)
   img.setAttribute('aria-hidden',String(slide!==n))
  })
  gallery.dataset.photo=images[slide].src.split('/').pop()!.split('.')[0]
  document.querySelector('#position')!.textContent='0'+(slide+1)
  elapsed=0
  track.style.transform='scaleX(0)'
 }
 document.querySelector<HTMLButtonElement>('#previous')!.onclick=()=>change(-1)
 document.querySelector<HTMLButtonElement>('#next')!.onclick=()=>change(1)
 let paused=reduce.matches, visible=true,frame=0,t=0,last=0,x=0,y=0,tx=0,ty=0
 const tau=Math.PI*2
 const dust=Array.from({length:1150},()=>[Math.random()*tau,Math.random(),Math.random()])
 const colors=['#55efff','#82baff','#6e75ff','#e5faff']
 function render(){
  const d=canvas.width
  ctx.setTransform(d/1000,0,0,d/1000,d/2,d/2)
  ctx.clearRect(-500,-500,1000,1000)
  ctx.globalCompositeOperation='lighter'
  ctx.fillStyle='#b6eaff'
  for(const [a,r,s] of dust){
   const radius=260+((r+t*.025)%1)*240
   ctx.globalAlpha=s*(500-radius)/255
   ctx.fillRect(Math.cos(a)*radius,Math.sin(a)*radius,1+s*1.8,1+s*1.8)
  }
  for(let j=0;j<58;j++){
   const f=j/58
   const phase=t*.48+f*2.8
   ctx.beginPath()
   for(let k=0;k<=220;k++){
    const a=tau*k/220
    const radius=287+f*66+Math.sin(a*3+phase)*f*57+Math.cos(a*2-t*.43+f*4)*f*39
    const px=radius*Math.cos(a)+x*f*23,py=radius*Math.sin(a)+y*f*23
    if(j%4===0)ctx.lineTo(px,py)
    else{
     ctx.fillStyle=colors[j%4]
     ctx.globalAlpha=(.32+.29*Math.cos(5*a-phase))*(1-f*.42)
     ctx.fillRect(px,py,1.8,1.8)
    }
   }
   if(j%4===0){ctx.strokeStyle=colors[j%3];ctx.lineWidth=j===0?2:.85;ctx.globalAlpha=j===0?.94:.33;ctx.stroke()}
  }
  for(let i=0;i<6;i++){
   const a=t*(i%2?-.6:.73)+i*2.41
   for(let k=0;k<45;k++){
    ctx.beginPath();ctx.arc(0,0,289+i*10,a+k*.021,a+(k+1)*.021)
    ctx.globalAlpha=k/48;ctx.lineWidth=1.8;ctx.strokeStyle=colors[i%4];ctx.stroke()
   }
  }
 }
 function tick(now:number){
  if(now-last>32){
   const delta=Math.min(100,now-last)
   t+=delta/1000;last=now
   elapsed+=delta
   if(elapsed>=duration)change(1)
   track.style.transform='scaleX('+elapsed/duration+')'
   x+=(tx-x)*.09;y+=(ty-y)*.09
   ring.style.translate=x*12+'px '+y*12+'px'
   render()
  }
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame)
  control.textContent=paused?'▶':'Ⅱ'
  control.setAttribute('aria-label',paused?'Play motion':'Pause motion')
  document.body.classList.toggle('still',paused)
  if(visible&&!paused&&!modal.open&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 control.onclick=()=>{paused=!paused;sync()}
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['open']})
 reduce.onchange=()=>{paused=reduce.matches;sync()}
 window.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1})
 new ResizeObserver(()=>{canvas.width=canvas.height=Math.min(1350,Math.round(canvas.clientWidth*devicePixelRatio));render()}).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
 sync()
}
