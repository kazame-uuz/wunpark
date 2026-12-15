import {brushIntro} from './intro'
import {slideshow} from './slideshow'
const splash=document.querySelector<HTMLDialogElement>('#start[open]')
if(splash)brushIntro(splash)
const links=[['/','Home'],['/worlds.html','Explore'],['/event.html','Event'],['/lounge.html','Entertainment'],['/about.html','About'],['/visit.html','Visit'],['/contact.html','Contact']]
const logo='<a class="logo" href="/" aria-label="WONPARK home"><svg viewBox="0 0 60 34" aria-hidden="true"><path fill="currentColor" d="M0 3h11l3 17L25 3h10l3 17L48 3h12L40 33H29l-3-16-10 16H5Z"/></svg>WONPARK</a>'
document.body.insertAdjacentHTML('afterbegin','<a class="skip" href="#main">Skip to content</a><header>'+logo+'<nav id="nav" aria-label="Main navigation">'+links.map(([u,l])=>'<a href="'+u+'" '+(location.pathname.replace(/index\.html$/, "")===u?'aria-current="page"':'')+'>'+l+'</a>').join('')+'</nav><a class="cta" href="/visit.html#directions">Plan your visit<i></i></a></header>')
document.body.insertAdjacentHTML('beforeend','<footer>'+logo+'<a href="https://www.esacart.com/wunpark-shanghai-sports-entertainment-center-design.html">Designs by ESAC</a><a href="https://www.shhk.gov.cn/slh/038001/20260330/547bdf3c-65e2-4e9c-bc05-657b2623f271.html">Photos by Hongkou District</a><a href="/contact.html">Contact</a><a href="/visit.html">Visitor guide <i></i></a></footer><dialog aria-label="Gallery"><form method="dialog"><button aria-label="Close">×</button></form><img alt=""><div class="row"><button aria-label="Previous image">←</button><span aria-live="polite"></span><button aria-label="Next image">→</button></div></dialog>')
document.querySelector('main')!.id='main'
const nav=document.querySelector<HTMLElement>('#nav')!
const activeLink=nav.querySelector<HTMLElement>('[aria-current]')
function revealActiveLink(){
 if(activeLink && nav.scrollWidth>nav.clientWidth){
  nav.scrollLeft=activeLink.offsetLeft+(activeLink.offsetWidth-nav.clientWidth)/2
 }
}
document.fonts.ready.then(revealActiveLink)
new ResizeObserver(revealActiveLink).observe(nav)
const mapLink=document.querySelector<HTMLAnchorElement>('.intro a[href^=http]')
if(mapLink)mapLink.id='directions'
const photos=['Illuminated slides','Park overview','Showtime lounge','Transfer station','Park layout','Hyper-Train Platform','VR motorcycles','Slide matrix','Racing simulators','Entrance','Refreshment counter','Mechanical installation']
const gallery=document.querySelector<HTMLDialogElement>('dialog[aria-label=Gallery]')!
let index=0
function show(n:number){
 index=(n+photos.length)%photos.length
 const image=gallery.querySelector('img')!
 image.src='/images/'+index+'.webp'
 image.alt=photos[index]
 gallery.querySelector('span')!.textContent=photos[index]+'  /  '+String(index+1).padStart(2,'0')
 if(!gallery.open)gallery.showModal()
}
document.querySelectorAll<HTMLButtonElement>('[data-photo]').forEach(btn=>btn.onclick=()=>show(Number(btn.dataset.photo)))
gallery.querySelectorAll<HTMLButtonElement>('.row button').forEach((btn,i)=>btn.onclick=()=>show(index+(i?1:-1)))
gallery.onkeydown=e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)}
if(document.querySelector('.hero'))slideshow()

const games=[
 ['VR motorcycles','Lean into a virtual race alongside your friends.',1,6],
 ['Racing simulators','Set a lap time from the cockpit.',1,8],
 ['Space-Time Hub','Watch the gears turn under shifting light.',1,5],
 ['Slide matrix','Pick a twisting route.',2,7],
 ['Climbing','Plan your next hold.',2,4],
 ['Electromagnetic zip line','Glide along a 150-metre line.',2,4],
 ['360° track cycling','Pedal around an elevated circuit.',2,4],
 ['Aerial bungee','Experience the drop and rebound.',2,4],
 ['Summit Warrior Tower','Test your balance ten metres up.',3,3],
 ['Self-driven zip line','Power your own trip along the line.',3,3],
 ['Rotating cinema','See the action from a moving seat.',3,3],
 ['Virtual reality','Put on a headset for a digital detour.',3,3],
 ['Bowling','Play a frame with your group.',4,2],
 ['KTV','Pick a track and take the microphone.',4,2],
 ['Themed party rooms','Gather for a private celebration.',4,2]
] as const
const descriptions=[
 'Put on a headset and take the handlebars. The virtual course winds through a jungle, while the row of bikes lets friends ride side by side.',
 'Settle into the low racing seat and follow the track on the display. Compare how each driver handles the same bends and see who can improve on their last lap.',
 'The rotating installation marks the transition from the mall to the Hyper-Train Platform. Look for the changing light on the mechanical rings as you walk around it.',
 'Look down from the upper deck to see how the slides weave between the walkways. Pick a route, then swap places with a friend for a different view of the descent.',
 'Trace a path up the wall before you leave the ground. The challenge is to link the holds in a sequence that works for your reach and balance.',
 'An electromagnetic system carries riders along an overhead line. Watch the activity floor pass underneath as the route stretches across the park.',
 'Follow the elevated track around a full circuit. The view changes with every turn as you pedal past the surrounding structures.',
 'This attraction focuses on vertical movement. The contrast between the drop and rebound makes it a different experience from travelling along a zip line.',
 'The tower rises through the industrial scenery of Detective Base. Take in the view between balance challenges and spot the walkways below.',
 'This line puts you in charge of moving along the route. Compare the rhythm of your own effort with the powered ride in Interstellar Adventure.',
 'The seat turns as the film unfolds, changing your perspective on the scene. A seated option between the more physical activities in Detective Base.',
 'Step into a virtual environment with a headset. Unlike the motorcycle simulators in Time Rift, the focus here is exploring a digital space.',
 'Take turns on the lanes and see who can clear the pins. A shared score gives everyone a reason to follow the game between turns.',
 'Choose songs together and pass the microphone around. Try a duet or pick a chorus the whole group knows.',
 'Use a themed room as a meeting point after exploring the park. Ask the venue about room capacity, availability and arrangements for your occasion.'
]
const zoneCopy=[
 'Start at the Hyper-Train Platform and choose between interactive games, aerial challenges, mechanical puzzles and social play.',
 'Follow the neon pipes and oversized gears from the entrance to the Space-Time Hub, then try a racing simulator or a VR motorcycle.',
 'Watch from the walkways or take on the slides, walls and aerial routes.',
 'Search for hidden controls among vintage dials and metal frames.',
 'Meet your group for bowling, sing together at KTV or bring everyone back to a themed party room.'
]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const observer=new IntersectionObserver(entries=>entries.forEach(({target,intersectionRatio})=>{
 if(intersectionRatio < .08)return
 observer.unobserve(target)
 target.classList.replace('waiting','seen')
 if(!reduced.matches)target.querySelectorAll<HTMLElement>('[data-count]').forEach(el=>{
  const start=performance.now()
  function count(now:number){
   const progress=Math.min(1,(now-start)/1200)
   el.textContent=String(Math.round(Number(el.dataset.count)*(1-(1-progress)**3)))
   if(progress<1)requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
 })
}),{threshold:.08})
const entrances=[
 '.cards article','.notes article','.stats','.index .pair',
 '.intro > *','body:not(.index) .pair > .picture',
 'body:not(.index,.visit) .pair > div','.visit .pair h2','.visit details',
 '.worlds .section > :is(h1,p)','.tabs a','.world article',
 '.attractions .section > :is(h1,p)','.filters'
]
document.querySelectorAll(entrances.join(',')).forEach(observeEntrance)
function observeEntrance(el:Element){
 el.classList.add('waiting')
 observer.observe(el)
}
const listing=document.querySelector<HTMLElement>('.games')
if(listing){
 const filters=document.querySelectorAll<HTMLButtonElement>('[data-filter]')
 const update=()=>{
  const active=Number(location.hash.match(/^#zone-([1-4])$/)?.[1]||0)
  filters.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)))
  listing.querySelectorAll(".waiting").forEach(card=>observer.unobserve(card))
  listing.replaceChildren()
  const total=games.filter(game=>!active||game[2]===active).length
  document.querySelector('.results')!.textContent=total+' experiences · '+filters[active].textContent
  for(let zone=1;zone<=4;zone++){
   if(active&&active!==zone)continue
   const photo=[5,6,7,3,2][zone]
   const section=document.createElement('section')
   section.className='stop'
   section.innerHTML='<div class="station"><button class="picture" aria-label="Enlarge '+photos[photo]+'"><img src="/images/'+photo+'.webp" alt="'+photos[photo]+'"><b>＋</b></button><h2>'+filters[zone].textContent+'</h2><p>'+zoneCopy[zone]+'</p></div><div class="choices"></div>'
   section.querySelector('button')!.onclick=()=>show(photo)
   const choices=section.querySelector('.choices')!
   games.forEach(([title,desc,z,id],n)=>{
    if(zone!==z)return
    const item=document.createElement('details')
    item.innerHTML='<summary><span>'+String(n+1).padStart(2,'0')+'</span><div><strong>'+title+'</strong><p>'+desc+'</p></div></summary><div class="explain"><p>'+descriptions[n]+'</p><button class="more">View '+photos[id].toLowerCase()+'<i></i></button></div>'
    item.querySelector('button')!.onclick=()=>show(id)
    choices.append(item)
   })
   listing.append(section)
   observeEntrance(section.querySelector('.station')!)
   section.querySelectorAll('details').forEach(observeEntrance)
  }
 }
 filters.forEach((btn,i)=>btn.onclick=()=>{location.hash=i?'zone-'+i:''})
 window.addEventListener('hashchange',update)
 update()
}
document.querySelectorAll<HTMLElement>('.cta,.cards .picture').forEach(el=>{
 el.onpointermove=e=>{
  if(reduced.matches||e.pointerType!=='mouse')return
  const box=el.getBoundingClientRect()
  const x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5
  el.style.transform=el.matches('.cta')?'translate('+x*12+'px,'+y*10+'px)':'perspective(700px) rotateY('+x*9+'deg) rotateX('+(-y*9)+'deg)'
 }
 el.onpointerleave=()=>el.style.transform=''
})
const rail=document.createElement('div')
rail.className='rail'
document.body.append(rail)
function scrollMotion(){
 const max=document.documentElement.scrollHeight-innerHeight
 rail.style.transform='scaleX('+(max>0?scrollY/max:0)+')'
 if(!reduced.matches)document.documentElement.style.setProperty('--drift',Math.min(scrollY*.16,125)+'px')
}
window.addEventListener('scroll',scrollMotion,{passive:true})
scrollMotion()
const belt=document.querySelector('.ribbon')
if(belt){
 belt.removeAttribute('aria-hidden')
 belt.firstElementChild!.setAttribute('aria-hidden','true')
 const pause=document.createElement('button')
 let stopped=reduced.matches
 function refresh(){
  belt!.classList.toggle('stopped',stopped)
  pause.setAttribute('aria-label',stopped?'Play ticker':'Pause ticker')
  pause.textContent=stopped?'▶':'Ⅱ'
 }
 pause.onclick=()=>{stopped=!stopped;refresh()}
 belt.append(pause)
 refresh()
}




const copyButton=document.querySelector<HTMLButtonElement>('#copy')
if(copyButton)copyButton.onclick=async()=>{
 const address=document.querySelector<HTMLElement>('#address')!
 const status=document.querySelector<HTMLElement>('#copyStatus')!
 try{
  await navigator.clipboard.writeText(address.innerText)
  status.textContent='Address copied.'
 }catch{
  const range=document.createRange()
  range.selectNodeContents(address)
  const selection=window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
  status.textContent='Select Copy to save the highlighted address.'
 }
}



