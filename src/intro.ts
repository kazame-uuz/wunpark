// Procedural ink poster. Paint the paper once, then uncover it with uneven brush tips.
type Pen = CanvasRenderingContext2D
const ink='#101029',paper='#fff6de',lemon='#eeff38'
const paints=[
 ['#ff4e13','#ff005f','#ffc914','#44fff9'],
 ['#00e8ee','#1150fc','#77ffd1','#ff369f'],
 ['#bf36ff','#5220eb','#ff3a95','#eaff23']
]
function drawSport(c:Pen,n:number){
 const [,shade,light,neon]=paints[n]
 c.lineJoin='round';c.lineCap='round'
 const path=(data:string,fill:string,stroke=ink,width=6)=>{
  const p=new Path2D(data)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 function disk(x:number,y:number,r:number,color:string,line=0){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()
  if(line){c.lineWidth=line;c.strokeStyle=ink;c.stroke()}
 }
 c.rotate(n===1?.15:-.19)
 // Hand-lettered impact marks, sparks and a vinyl sticker outline.
 path('M-146 -22L-79 -46L-121 -107L-32 -72L-8 -119L32 -68L121 -117L91 -49L152 -48L114 5L138 68L65 46L31 110L-2 63L-117 108L-81 44L-149 55L-107 9Z',ink,paper,6)
 path('M-142 -102L-105 -74M-150 -75L-117 -59M98 81L136 116M119 73L152 90','',ink,8)
 path('M-120 -18L-71 -28L-93 -80L0 -38L95 -88L68 -13L128 -32L82 13L109 40L24 27L-26 77L-26 48L-101 89L-65 25L-126 37L-83 3Z',neon,ink,3)
 if(n===0){
  // VR visor, head strap, twin optics
  path('M-85 -17Q-87 -102 0 -98Q91 -100 88 -15H66Q63 -78 0 -76Q-63 -76 -62 -15Z',light)
  path('M-90 -31Q-126 -32 -114 22L-86 32H92L116 23Q127 -31 94 -31Z',neon)
  path('M-97 -31Q-93 -49 -66 -51Q-9 -58 73 -49Q98 -47 99 -18L97 27Q91 62 46 58L22 55Q3 25 -17 55L-59 56Q-97 55 -98 20Z',paper)
  path('M-83 -26Q-77 -40 -39 -39L61 -36Q84 -36 84 -16L81 23Q78 44 31 40Q0 9 -31 40L-66 38Q-88 36 -83 -26Z',ink)
  path('M-70 12L-49 -22H-31L-53 12ZM-42 12L-20 -22H-11L-33 12Z',neon,ink,0)
  path('M12 -22L37 14L63 -22M48 14L67 -10','',light,7)
  path('M-75 76Q-9 52 80 78M-20 89L66 88','',ink,6)
 }else if(n===1){
  // Bowling pins and ball
  for(const angle of [-.58,.58,0]){
   c.save();c.translate(0,41);c.rotate(angle)
   path('M-17 0Q-36 -22 -17 -63Q-8 -86 -16 -112C-28 -159 28 -159 16 -112Q9 -85 18 -64Q35 -19 17 0Z',paper)
   path('M-14 -102H14M-13 -90H13','',shade,7)
   c.restore()
  }
  disk(22,39,60,neon,8)
  path('M-29 37Q0 95 77 34Q68 93 22 96Q-32 91 -29 37Z',shade,ink,0)
  disk(10,9,8,ink);disk(35,13,8,ink);disk(17,32,9,ink)
  path('M-98 81L-45 68M-107 98L-23 86','',lemon,6)
 }else{
  // Racing wheel with chequered pennant
  c.save();c.rotate(.25)
  for(let j=0;j<4;j++)for(let k=0;k<6;k++){
   c.fillStyle=(j+k)%2?paper:ink
   c.fillRect(k*20-12,j*20-109,20.5,20.5)
  }
  c.restore()
  disk(-4,8,88,ink,3);disk(-4,8,77,light);disk(-4,8,63,ink);disk(-4,8,54,shade)
  path('M-59 -6L48 -6L50 11L17 24L7 68H-17L-26 27L-57 13Z',paper)
  disk(-4,10,25,ink);path('M-1 -7L-17 13H-7L-9 26L10 5H0L5 -7Z',neon,ink,0)
  path('M-14 -71L-14 -56H7V-71Z',neon,ink,2)
 }
 path('M-141 63L-134 80L-115 83L-134 89L-140 108L-146 89L-165 84L-147 79Z',paper,ink,3)
}
function paint(c:Pen,n:number,w:number,h:number){
 const [base,shade,light,neon]=paints[n]
 let seed=37+n
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const size=Math.min(w,h*.64)
 c.fillStyle=base;c.fillRect(0,0,w,h)
 // Successive transparent pigment washes share a contour with irregular wet edges.
 for(let i=0;i<24;i++){
  const x=rnd()*w,y=rnd()*h,r=size*(.13+rnd()*.56)
  c.fillStyle=[shade,light,shade,ink,paper,base][i%6]
  const contour=Array.from({length:48},()=>rnd()*.3+.85)
  for(let j=0;j<9;j++){
   c.globalAlpha=.044;c.beginPath()
   contour.forEach((q,k)=>{
    const a=k*Math.PI/24,b=(q+rnd()*.13)*r
    c.lineTo(x+Math.cos(a)*b,y+Math.sin(a)*b*1.32)
   })
   c.closePath();c.fill()
  }
 }
 c.globalAlpha=1
 for(let j=0;j<140;j++){
  const x=rnd()*w,y=rnd()*h,r=rnd()**4*size*.02+1
  c.fillStyle=[ink,light,paper][j%3]
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  if(j%6===0)c.fillRect(x,y,r*.48,rnd()*h*.12)
 }
 for(let j=0;j<10;j++){
  const x=rnd()*w,y=rnd()*h
  c.strokeStyle=[ink,paper,neon][j%3];c.lineWidth=size*(.002+rnd()*.012)
  c.beginPath();c.moveTo(x-w*.33,y+h*.1);c.lineTo(x,y);c.lineTo(x-w*.1,y+h*.08);c.lineTo(x+w*.45,y-h*.08);c.stroke()
 }
 c.save()
 c.translate(w*.5,h*[.26,.798,.25][n])
 c.scale(size/415,size/415)
 drawSport(c,n)
 c.restore()
 // Paper tooth
 const pixels=c.getImageData(0,0,w,h)
 for(let i=0;i<pixels.data.length;i+=4){
  const grain=(rnd()-.5)*38
  for(let j=0;j<3;j++)pixels.data[i+j]+=grain
 }
 c.putImageData(pixels,0,0)
}
export function brushIntro(dialog:HTMLDialogElement){
 const brushDuration=500, stagger=400
 const brushes=Array.from(dialog.querySelectorAll('canvas'),(canvas,n)=>{
  const scale=Math.min(devicePixelRatio,820/canvas.clientWidth,1440/canvas.clientHeight)
  const w=canvas.width=Math.round(canvas.clientWidth*scale)
  const h=canvas.height=Math.round(canvas.clientHeight*scale)
  const layer=document.createElement('canvas')
  layer.width=w;layer.height=h
  paint(layer.getContext('2d')!,n,w,h)
  const ctx=canvas.getContext('2d')!
  const tips=Array.from({length:175},(_,k)=>Math.sin(k*.06)*.029+Math.sin(k*.25)*.016+Math.random()*.04+(Math.random()<.12?.085:0))
  return (time:number)=>{
   const p=Math.min(1,(time-n*stagger)/brushDuration)
   if(p<=0)return
   ctx.beginPath()
   const up=n===1
   ctx.moveTo(0,up?h:0)
   tips.forEach((v,k)=>{
    const y=(1.29*p-.19+v)*h
    const x=w*k/tips.length
    ctx.lineTo(x,up?h-y:y);ctx.lineTo(x+w/tips.length,up?h-y:y)
   })
   ctx.lineTo(w,up?h:0);ctx.closePath()
   ctx.save();ctx.clip();ctx.drawImage(layer,0,0);ctx.restore()
  }
 })
 const duration=(brushes.length-1)*stagger+brushDuration
 // Start the brush and logo clocks together, once all three canvases are ready.
 dialog.style.setProperty('--duration', (duration + 800) + 'ms')
 dialog.classList.add('painting')
 const start=performance.now()
 function frame(now:number){
  if(!dialog.open)return
  brushes.forEach(brush=>brush(now-start))
  if(now-start<duration)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}

