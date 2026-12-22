import {Exhibit, navy,coal,cream,orange,gold,brass,silver,steel,rubber,mint,teal,tau,PI} from './studio'
import {platform,gear,lamps} from './fixtures'

// A helmeted station guide built out of the park's white, orange and chrome finishes.
function guide(e:Exhibit){
 const cyan=e.glow(0x89fff9)
 for(const s of [-1,1]){
  e.oval(coal,.42*s,.61,0,.259,.52,.25).rotation.z=s*.15
  e.oval(orange,s*.46,.18,.12,.378,.162,.53)
  e.oval(cream,s*.46,.28,.12,.38,.225,.535)
  e.disc(silver,s*.46,.45,0,.31,.19)
  e.box(navy,s*.45,.66,.2,.34,.31,.18,.07)
  e.box(orange,s*.45,.66,.298,.18,.065,.02)
  e.group(.56*s,1.55,0,()=>{
   e.oval(orange,0,0,0,.23)
   e.disc(coal,0,-.28,0,.176,.55)
   e.taper(silver,0,-.68,0,.185,.257,.52)
   e.disc(orange,0,-.94,0,.275,.16)
   e.oval(rubber,0,-1.14,.03,.197,.22,.186)
   e.oval(cream,-s*.16,-1.08,.12,.09,.11,.09)
  }).rotation.z=.44*s
 }
 e.oval(silver,0,1.29,0,.66,.71,.52)
 e.disc(coal,0,1.84,0,.61,.26)
 e.disc(cream,0,1.9,0,.73,.16)
 e.disc(orange,0,1.37,.48,.293,.14,true,8)
 e.disc(coal,0,1.37,.575,.22,.08,true,8)
 e.ring(cyan,0,1.37,.636,.147,.037)
 e.halo(mint,0,1.37,.67,.95)
 const head=e.group(0,2.73,0,()=>{
  e.oval(cream,0,0,0,1.02,.92,.91)
  e.box(orange,0,0,.5,1.84,1.28,.94,.44)
  e.box(coal,0,.02,.6,1.73,1.12,.87,.39)
  e.box(orange,0,.82,.06,.35,.22,.47,.095)
  for(const s of [-1,1]){
   for(const [r,c,x] of [[.45,navy,.93],[.395,orange,1.055],[.24,silver,1.18]]){
    e.disc(c,s*x,0,0,r,.19,false).rotation.z=PI/2
   }
   e.pipe(cyan,[[s*.51,0,1.055],[s*.345,.135,1.063],[s*.181,0,1.055]],.042,12)
   e.halo(mint,s*.35,0,1.11,.7,.23)
  }
  e.pipe(cream,[[-.12,-.18,1.047],[0,-.237,1.047],[.12,-.18,1.047]],.02,12)
 })
 e.motion(head,t=>{head.rotation.y=.18*Math.sin(1.4*t);head.rotation.z=.07*Math.cos(1.4*t)})
}

function hub(e:Exhibit){
 const cyan=e.glow(0x7ffff9),amber=e.glow(0xffbc36)
 e.shadow(0,0,6.7,6.7,.026)
 e.disc(coal,0,.08,0,2.58,.12,false,72)
 e.ring(orange,0,.145,0,2.52,.074,true)
 for(let j=0;j<32;j++){
  const a=j*tau/32
  e.box(j%4===0?cyan:steel,2.22*Math.sin(a),.146,2.22*Math.cos(a),.074,.018,j%4===0?.38:.18).rotation.y=a
 }
 e.disc(steel,0,.33,0,1.92,.39)
 e.ring(cyan,0,.29,0,1.935,.063,true)
 e.disc(silver,0,.58,0,1.73,.2)
 e.disc(navy,0,.69,0,1.53,.12)
 e.ring(e.glow(cream),0,.76,0,1.5,.048,true)
 e.group(0,.754,0,()=>guide(e)).rotation.y=.27
 e.group(0,1.74,0,()=>{
 const cog=e.group(0,6.38,0,()=>{
  gear(e,0,0,0,3.04,brass,24).rotation.x=-PI/2
  e.disc(navy,0,.13,0,2.37,.25,false,64)
  e.ring(silver,0,.28,0,2.29,.049,true)
  e.ring(cyan,0,.27,0,1.65,.052,true)
  e.ring(steel,0,.27,0,1.31,.097,true)
  e.disc(coal,0,.3,0,1.08,.25)
  e.ring(amber,0,.44,0,.92,.04,true)
  e.disc(steel,0,.44,0,.74,.2)
  e.disc(brass,0,.55,0,.48,.17,false,8)
  for(let j=0;j<24;j++){
   const a=tau*j/24
   e.box(amber,3.08*Math.sin(a),0,3.08*Math.cos(a),.31,.1,.045).rotation.y=a
   e.box(j%2===0?e.glow(cream):steel,2*Math.sin(a),.28,2*Math.cos(a),.085,.054,j%2===0?.42:.21).rotation.y=a
  }
 })
 e.motion(cog,t=>cog.rotation.y=-t*.38)
 e.disc(coal,0,6.16,0,2.64,.26)
 e.disc(silver,0,5.95,0,2.39,.19)
 e.disc(navy,0,5.76,0,1.84,.27)
 e.disc(brass,0,5.48,0,1.34,.34)
 e.disc(e.glow(cream),0,5.29,0,1.15,.085)
 for(const [r,y,c] of [[2.67,6.16,amber],[2.29,5.88,cyan],[1.86,5.64,cyan],[1.34,5.42,amber]] as const)e.ring(c,0,y,0,r,.049,true)
 for(let j=0;j<28;j++){
  const a=tau*j/28
  e.box(e.glow(cream),Math.sin(a)*1.844,5.768,Math.cos(a)*1.844,.054,j%7===0?.22:.13,.028).rotation.y=a
 }
 for(const s of [-1,1]){
  e.pipe(steel,[[s*2.3,6.43,-.8],[s*3.56,6.43,-2],[s*3.56,6.43,-5.12],[s*3.56,2.944,-6.36]],.18)
  e.halo(mint,s*1.7,5.82,1.68,2,.3)
 }
 })
}


function screen(e:Exhibit,x:number,y:number,z:number,w:number,h:number,vr:boolean){
 e.box(rubber,x,y,z,w+.18,h+.2,.21,.085)
 e.panel('racing'+vr,x,y,z+.11,w,h,ctx=>{
  const sky=ctx.createLinearGradient(0,0,0,256)
  sky.addColorStop(0,'#062861');sky.addColorStop(.5,vr?'#46faf1':'#ff8b35');sky.addColorStop(1,'#0b2548')
  ctx.fillStyle=sky;ctx.fillRect(0,0,768,256)
  ctx.fillStyle='#ffe677';ctx.beginPath();ctx.arc(428,95,51,0,tau);ctx.fill()
  for(let j=0;j<46;j++){
   const h=50+38*Math.cos(j*3.6)+10*Math.cos(j*21)
   ctx.fillStyle='#172852';ctx.fillRect(j*17,140-h,19,h+20)
   ctx.fillStyle=vr?'#54ffec':'#ff647c';ctx.fillRect(j*17,144-h,12,5)
  }
  ctx.beginPath();ctx.moveTo(300,150);ctx.lineTo(460,150);ctx.lineTo(768,256);ctx.lineTo(0,256);ctx.closePath()
  ctx.fillStyle='#303e6c';ctx.fill()
  for(const sign of [-1,1]){
   ctx.strokeStyle=vr?'#90ffff':'#fffa8a';ctx.lineWidth=9
   ctx.beginPath();ctx.moveTo(384+sign*70,150);ctx.lineTo(384+sign*323,256);ctx.stroke()
  }
 })
}
function bike(e:Exhibit){
 const cyan=e.glow(0x62ffff)
 e.box(coal,0,.25,0,1.37,.43,2.92,.15)
 for(const s of [-1,1]){
  e.box(cyan,s*.612,.44,.05,.058,.04,2.43)
  e.box(steel,s*.49,.74,-.15,.22,.5,1.6,.104)
  for(let i=0;i<3;i++)e.box(cyan,s*.51,.69+i*.1,1.38,.21,.043,.09)
  e.disc(teal,s*.44,1.18,.01,.33,.16,false).rotation.z=PI/2
  e.disc(cyan,s*.534,1.18,.01,.2,.03,false).rotation.z=PI/2
  e.bar(silver,[s*.21,.78,1.09],[s*.28,1.5,.62],.074)
 }
 e.disc(rubber,0,.9,.97,.46,.37,false).rotation.z=PI/2
 e.box(cream,0,1.18,.03,.88,.52,2.28,.24).rotation.x=-.18
 e.oval(coal,0,1.46,-.47,.369,.16,.74)
 e.box(cream,0,1.67,.73,.99,.97,.69,.27).rotation.x=-.33
 e.box(coal,0,1.86,.91,.8,.52,.19,.091).rotation.x=-.33
 e.box(cyan,0,1.62,1.098,.46,.13,.085,.04)
 e.halo(mint,0,1.64,1.2,1.39,.45)
 e.bar(rubber,[-.67,2,.43],[.67,2,.43],.067)
}
function racer(e:Exhibit){
 e.box(coal,0,.23,0,2.26,.39,3.52,.16)
 e.box(steel,0,.53,0,2.13,.25,3.14,.11)
 e.box(orange,0,.94,0,2.24,.82,3.33,.39)
 e.oval(cream,0,1.27,.27,1.02,.44,1.41)
 e.box(coal,0,1.65,.29,1.08,1.39,.48,.22).rotation.x=.29
 e.box(orange,0,1.9,1.43,2.5,.16,.51,.061)
 e.ring(rubber,0,1.72,-.81,.35,.08).rotation.x=-.64
 for(const s of [-1,1]){
  e.box(orange,s*.92,1.41,1.42,.19,1,.34,.078)
  e.disc(e.glow(0xffd687),s*.59,.96,1.64,.117,.08,true)
  e.box(orange,s*1.18,1.88,1.4,.15,.48,.73,.07)
 }
}
export function timeRift(e:Exhibit){
 platform(e,mint,0x435368)
 for(let i=-4;i<=4;i++)e.box(navy,i*1.62,.02,0,.016,.005,10.55)
 for(let i=-3;i<=3;i++)e.box(navy,0,.02,i*1.6,15.4,.005,.018)
 e.box(coal,0,2.56,-4.87,14.7,5.19,.71,.29)
 for(let j=-3;j<=3;j++)e.box(j===0?mint:steel,j*.47,2.42,-4.43,.22,4.8,.13,.058)
 e.box(steel,0,5.02,-4.33,14.8,.42,.55,.19)
 for(const s of [-1,1]){
  const cog=gear(e,s*.849,3.63+s*.47,-4.13,.872,brass,14)
  e.motion(cog,t=>{cog.rotation.z=t*s*.397})
 }
 for(const side of [-1,1]){
  e.group(side*4.6,0,-2.22,()=>{
   const vr=side>0,accent=vr?mint:orange
   e.box(navy,0,2.3,-1.92,5.81,4.7,.5,.21)
   for(const s of [-1,1]){
    e.box(accent,s*2.86,2.44,-1.55,.32,4.88,.69,.14)
    e.box(e.glow(cream),s*2.86,2.5,-1.19,.064,3.79,.04)
   }
   e.box(accent,0,4.68,-1.57,6.16,1.03,.77,.2)
   e.sign(vr?'VR RIDERS':'FORMULA',0,4.7,-1.166,3.47,.78,navy)
   lamps(e,0,4.042,-1.38,5.12,0xffefba,10)
   for(let j=0;j<(vr?3:2);j++){
    const x=vr?(j-1)*1.77:(j-.5)*2.63
    screen(e,x,2.98,-1.59,vr?1.48:2.34,1.58,vr)
    e.shadow(x,.4,4.6,6,.033)
    e.group(x,0,.35,()=>vr?bike(e):racer(e))
   }
   for(const s of [-1,1])for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    e.box((j+k)%2?cream:coal,s*(1.97+.217*j),4.58+.22*k,-1.17,.214,.214,.03)
   }
  }).rotation.y=-side*.24
  e.group(4.95*side,0,3.62,()=>{
   e.shadow(0,0,5.3,2.4,.032)
   e.box(navy,0,.19,0,3.54,.35,.86,.12)
   e.box(steel,0,.78,0,3.45,1.14,.6,.19)
   e.box(coal,0,.78,.3,3.13,.77,.05)
   e.box(e.glow(mint),0,1.32,0,3.33,.065,.57)
   e.box(silver,0,1.43,0,3.5,.16,.73,.07)
   for(let j=-2;j<=2;j++)for(const k of [-1,1]){
    e.box(e.glow(mint),j*.49,.78+k*.13,.34,.096,.37,.03).rotation.z=-k*side*.71
   }
   e.box(navy,side*1.3,1.57,0,.47,.23,.55,.085)
   e.box(e.glow(mint),side*1.3,1.69,0,.31,.025,.34)
   e.halo(mint,0,1.3,.4,1.82,.36)
  }).rotation.y=-side*.24
 }
 e.group(-.37,0,1.72,()=>hub(e))
}
