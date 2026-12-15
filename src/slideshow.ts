export function slideshow(){
 const slides=[0,6,7,8]
 const captions=['Slide matrix','VR motorcycles','Slide matrix','Racing simulators']
 const hero=document.querySelector<HTMLElement>('.hero')!
 const stage=hero.querySelector<HTMLElement>('.stage')!
 const control=hero.querySelector<HTMLButtonElement>('#motion')!
 const gallery=hero.querySelector<HTMLElement>('.view')!
 const track=hero.querySelector<HTMLElement>('.track b')!
 const modal=document.querySelector<HTMLDialogElement>('dialog[aria-label=Gallery]')!
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const images=slides.map((file,n)=>{
   const image=n?new Image():stage.querySelector('img')!
   if(n){image.src='/images/'+file+'.webp';stage.append(image)}
   image.alt=captions[n]
   return image
 })
 let paused=reduced.matches,visible=true,current=0,frame=0,last=0,elapsed=0
 function change(step:number){
   current=(current+step+slides.length)%slides.length
   images.forEach((img,n)=>{
     img.classList.toggle('current',n===current)
     img.setAttribute('aria-hidden',String(n!==current))
   })
   gallery.dataset.photo=String(slides[current])
   hero.querySelector('.frame-title')!.textContent=captions[current]
   hero.querySelector('#position')!.textContent='0'+(current+1)
   elapsed=0
   track.style.transform='scaleX(0)'
 }
 function tick(time:number){
   elapsed+=Math.min(100,time-last)
   last=time
   if(elapsed>=5500)change(1)
   track.style.transform='scaleX('+elapsed/5500+')'
   frame=requestAnimationFrame(tick)
 }
 function sync(){
   cancelAnimationFrame(frame)
   control.textContent=paused?'▶':'Ⅱ'
   control.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')
   const running=!document.querySelector("#start[open]")&&visible&&!paused&&!modal.open&&!document.hidden
   hero.classList.toggle('still',!running)
   if(running){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 hero.querySelector<HTMLButtonElement>('#previous')!.onclick=()=>change(-1)
 hero.querySelector<HTMLButtonElement>('#next')!.onclick=()=>change(1)
 document.querySelector('#start')?.addEventListener('close',sync)
 control.onclick=()=>{paused=!paused;sync()}
 reduced.onchange=()=>{paused=reduced.matches;sync()}
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(sync).observe(modal,{attributeFilter:['open']})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero)
 let start=0
 stage.addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true})
 stage.addEventListener('touchend',e=>{
   const delta=e.changedTouches[0].clientX-start
   if(Math.abs(delta)>55)change(delta<0?1:-1)
 })
 change(0)
 sync()
}

