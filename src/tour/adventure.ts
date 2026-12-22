import * as T from 'three'
import {Exhibit, type XYZ, navy,coal,orange,steel,brass,copper,cream,silver,gold,mint,rubber,red,PI,tau} from './studio'
import {platform,post,rail,strips,truss} from './fixtures'

function slideMatrix(e:Exhibit){
 const center=-4.02
 // Sweep four shallow chutes down a shared curve, with raised dividers and a soft run-out.
 const profile:XYZ[]=[[0,6.12,-3.28],[0,5.81,-2.44],[0,4.21,-1.53],[0,2.23,-.62],[0,1.23,.27],[0,.89,1.16],[0,.98,2.28],[0,.58,3.69],[0,.55,4.85]]
 const track=(x:number,dy:number):XYZ[]=>profile.map(([,y,z])=>[x,y+dy,z])
 e.shadow(center,1,10,10,.025)
 for(const s of [-1,1]){
  for(const [y,z] of [[5.94,-3.34],[3.14,-1.25],[.84,1.16],[.5,4.12]])post(e,center+s*2.3,z,y,steel,.25)
  e.bar(steel,[center+s*2.3,.3,-3.34],[center+s*2.3,3.04,-1.25],.085)
 }
 for(let j=0;j<4;j++){
  const x=center+(j-1.5)*1.42
  const color=j<2?gold:orange
  strips(e,track(x,0),1.42,color)
  strips(e,track(x,.012),.84,coal)
  for(const s of [-1,1])strips(e,track(x+s*.447,.025),.028,cream)
  e.disc(navy,x,6.4,-3.44,.73,.69,true)
  e.disc(rubber,x,6.4,-3.066,.597,.067,true)
  e.ring(color,x,6.4,-3.045,.67,.069)
  e.pipe(steel,[[x,6.37,-3.56],[x,6.49,-4.05],[x,6.12,-4.37],[x,5.32,-4.37]],.679)
  e.box(color,x,.293,4.83,1.415,.54,.24,.093)
  e.sign('0'+(j+1),x,.299,4.96,.45,.385,coal)
 }
 for(let j=0;j<=4;j++){
  const x=center+(j-2)*1.42
  e.pipe(navy,track(x,.01),.15,54)
  e.pipe(e.glow(j%2?cream:mint),track(x,.153),.034,54)
 }
 e.box(coal,center,5.5,-3.74,6.42,.46,2.86,.13)
 for(const s of [-1,1]){
  post(e,center+3.07*s,-3.81,8.17,navy,.3)
  e.group(center+s*3.07,5.73,-3.8,()=>rail(e,0,0,0,2.2,1.32)).rotation.y=PI/2
 }
 e.box(orange,center,7.98,-3.96,6.58,1.03,.36,.16)
 e.sign('SLIDE MATRIX',center,7.96,-3.762,4.22,.83,cream)
 for(const s of [-1,1])for(let j=0;j<3;j++){
  e.box(coal,center+s*(2.24+j*.225),7.98,-3.762,.109,.56,.038).rotation.z=-.36
 }
}

function climbing(e:Exhibit){
 e.box(navy,3.62,3.35,-4.94,7.83,6.71,.39,.16)
 for(let i=0;i<4;i++){
  const x=.81+i*1.88
  e.box(i%2?0xf0d9ac:0xd8b791,x,3.36,-4.65,1.855,6.38,.2,.08)
  for(let j=0;j<7;j++){
   const h=.84+j*.781
   const u=x+.49*Math.sin(i*2+j*3.6)
   e.oval([red,navy,orange,steel][(i+j)%4],u,h,-4.5,.235,.141,.14).rotation.z=i+j
   if(j%3===1){
    const prism=e.studio.shape('climb',()=>new T.ConeGeometry(.53,.38,4))
    e.mesh(prism,[copper,navy,orange][(i+j)%3],x+(x-u)*.75,h+.17,-4.52).rotation.set(PI/2,(i+j)*.54,0)
   }
  }
  e.disc(steel,x,6.23,-4.41,.18,.18,true)
  e.bar(coal,[x,6.2,-4.21],[x,.1,-4.19],.029)
 }
 e.box(orange,3.65,.13,-3.28,7.43,.22,2.21,.1)
}

function cannon(e:Exhibit){
 truss(e,3.51,9.31,-1.32,7.57,.41)
 for(const s of [-1,1]){
  post(e,3.51+s*3.66,-1.32,9.43,steel,.25)
  e.bar(coal,[3.45+s,9.25,-1.32],[3.45+s,7.65,-1.1+s*.85],.088)
 }
 const amber=e.glow(0xffb339)
 e.group(3.5,7.38,-1.24,()=>{
  // Steam-engine barrel bands, radial fins and a coiled power cable.
  e.disc(copper,0,0,0,1.025,3.18,true)
  e.disc(steel,0,0,-1.47,1.19,.5,true)
  e.disc(brass,0,0,-1.95,.79,.55,true)
  for(const z of [-1.43,-.64,.6,1.29]){
   e.disc(coal,0,0,z,1.115,.28,true)
   e.ring(amber,0,0,z,1.1,.036)
  }
  for(let j=0;j<12;j++){
   const a=j*tau/12
   e.box(brass,Math.sin(a)*1.04,Math.cos(a)*1.04,0,.228,.1,.85,.036).rotation.z=-a
  }
  e.disc(steel,0,0,1.86,.87,.71,true)
  e.ring(e.glow(mint),0,0,2.19,.84,.074)
  e.disc(navy,0,0,2.43,.686,.48,true)
  e.disc(red,0,0,2.71,.49,.17,true)
  e.ring(amber,0,0,2.82,.384,.038)
  e.disc(coal,0,0,2.91,.26,.28,true)
  e.disc(amber,0,0,3.1,.122,.18,true)
  e.halo(orange,0,0,3.2,2,.58)
  e.pipe(navy,[[0,0,-2.11],[0,-.54,-2.95],[0,-2,-3.5],[0,-2.6,-4.5]],.105)
 }).rotation.set(.13,-.85,0)
}


function loopBike(e:Exhibit){
 const led=e.glow(0x6afff4)
 e.group(3.38,0,2.19,()=>{
  e.shadow(0,0,8,4,.027)
  e.box(steel,0,.13,0,6.93,.21,2.6,.09)
  const r=2.91
  for(const side of [-1,1]){
   const x=side*r
   for(const z of [-.86,.86]){
    e.bar(orange,[x,.15,z],[x,3.22,0],.104,true)
    e.box(coal,x,.32,z,.44,.25,.47,.04)
   }
   e.ring(orange,0,3.25,side*.21,r,.127)
  }
  e.ring(navy,0,3.25,0,r,.216)
  e.ring(led,0,3.25,.328,r,.037)
  e.ring(brass,0,3.25,.32,r+.096,.03)
  e.bar(cream,[0,.2,-.39],[0,6.16,-.39],.14,true)
  e.disc(steel,0,3.25,-.13,.4,.7,true)
  const pivot=e.group(0,3.25,0,()=>{
   e.bar(cream,[0,-2.04,-.18],[0,2.07,-.18],.092,true)
   e.bar(led,[0,0,-.066],[0,2,-.066],.044)
   e.disc(cream,0,2.18,-.18,.39,.53)
   e.disc(orange,0,2.07,-.18,.405,.068)
   e.disc(navy,0,0,.2,.34,.23,true)
   e.disc(led,0,0,.35,.185,.07,true)
   e.disc(coal,0,0,.4,.112,.04,true,6)
   // The bike is fixed to a counterweighted arm. Both wheels meet the inside rail.
   for(const x of [-.97,.97]){
    e.ring(rubber,x,-1.946,.01,.437,.09)
    e.ring(silver,x,-1.946,.01,.35,.04)
    for(let i=0;i<5;i++)e.box(silver,x,-1.946,.01,.686,.023,.023).rotation.z=i*PI/5
    e.disc(orange,x,-1.946,.01,.114,.27,true)
   }
   const frame:XYZ[]=[[-.97,-1.946,0],[-.34,-1.26,0],[.58,-1.26,0],[.97,-1.946,0]]
   for(let j=1;j<frame.length;j++)e.bar(cream,frame[j-1],frame[j],.067)
   for(let j=0;j<3;j++)e.bar(orange,frame[j],[0,-1.956,0],.065)
   e.disc(steel,0,-1.956,0,.21,.29,true)
   e.bar(navy,[0,-1.956,.18],[.245,-2.1,.18],.054)
   e.box(rubber,.245,-2.1,.18,.18,.085,.28)
   e.bar(silver,frame[1],[-.43,-.98,0],.07)
   e.oval(rubber,-.45,-.97,0,.34,.105,.19)
   e.bar(silver,frame[2],[.47,-.91,0],.066)
   e.bar(navy,[.47,-.91,-.37],[.47,-.91,.37],.075)
  })
  e.motion(pivot,t=>{pivot.rotation.z=.55*Math.sin(t*1.6+.84)})
  rail(e,0,.053,1.31,6.86,.74,led)
  for(const side of [-1,1])e.group(3.43*side,.053,0,()=>rail(e,0,0,0,2.62,.74,led)).rotation.y=PI/2
  e.box(orange,0,.43,1.421,2.7,.74,.122,.05)
  e.sign('360° LOOP',0,.43,1.49,2.51,.569,cream)
 }).rotation.y=.24
}

export function adventure(e:Exhibit){
 platform(e,gold,0x414858)
 slideMatrix(e)
 climbing(e)
 cannon(e)
 loopBike(e)
}
