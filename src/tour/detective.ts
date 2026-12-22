import * as T from 'three'
import {Exhibit, type XYZ, navy,coal,steel,brass,copper,cream,silver,orange,gold,red,mint,PI,tau} from './studio'
import {platform,post,rail,gear} from './fixtures'

const indigo=0x393967, timber=0xd18648, lilac=0x8276ef

function tower(e:Exhibit,side:number){
 const cyan=e.glow(0x62f9ff)
 const x=side*5.43,z=-.94
 e.group(x,0,z,()=>{
  e.shadow(0,0,6.7,7.7,.027)
  for(const s of [-1,1])for(const t of [-1,1]){
   post(e,s*1.36,t*1.81,8.95,navy,.33)
   for(const h of [2.5,5.5,7.88]){
    e.disc(copper,s*1.36,h,t*1.81,.244,.37)
    e.disc(brass,s*1.36,h+.114,t*1.81,.264,.06)
   }
  }
  for(const height of [0,2.73,5.72]){
   e.box(indigo,0,height+.202,0,3.63,.38,4.45,.16)
   e.box(steel,0,height+.41,0,3.48,.08,4.22)
   e.box(cyan,0,height+.137,2.234,2.97,.06,.03)
   e.box(cyan,side*1.82,height+.137,0,.03,.06,3.84)
   if(height>0){
    rail(e,0,height+.43,1.89,2.75,.99,brass)
    rail(e,0,height+.43,-1.89,2.75,.99,brass)
    e.group(side*1.47,height+.43,0,()=>rail(e,0,0,0,3.73,.99,brass)).rotation.y=PI/2
   }
   if(height<5){
    // Alternating flights of open industrial stairs inside each tower
    const dir=height===0?side:-side
    const y=height+.449
    for(let i=0;i<10;i++){
     const u=i/9
     e.box(i%2?timber:brass,dir*.61,y+u*2.68,dir*(1.54-u*3.08),1.17,.106,.4,.035)
    }
    e.bar(steel,[dir*.61,y-.06,dir*1.64],[dir*.61,y+2.6,-dir*1.54],.087,true)
    e.bar(brass,[0,y+.78,dir*1.54],[0,y+3.46,-dir*1.54],.053)
    e.bar(steel,[0,y,dir*1.54],[0,y+.78,dir*1.54],.039)
   }
  }
  e.box(indigo,0,8.37,0,3.74,.42,4.52,.205)
  for(const s of [-1,1]){
   e.box(cyan,s*1.84,8.28,0,.04,.067,4.18)
   e.bar(coal,[-1.4,8.97,s*1.81],[1.41,8.97,s*1.81],.12,true)
   e.bar(coal,[s*1.36,8.97,-1.81],[s*1.36,8.97,1.81],.12,true)
  }
  e.box(orange,0,9.32,1.89,3.28,.832,.293,.09)
  e.sign(side<0?'SUMMIT':'WARRIOR',0,9.32,2.054,2.84,.628,cream)
  e.halo(mint,side*1.59,8.23,2.2,1.66,.5)
  // The overhead trolley follows the rounded end of the steel track.
  for(const h of [8.05,8.53]){
   const path:XYZ[]=Array.from({length:23},(_,i)=>{
    const a=i*PI/22
    return [side*(-.61+2.65*Math.sin(a)),h,2.71*Math.cos(a)]
   })
   e.pipe(indigo,path,.115,38)
   if(h===8.05)e.pipe(cyan,path.map(([u,v,w])=>[u,v-.105,w]),.045,38)
   else for(let i=0;i<=22;i+=2){
    const [u,v,w]=path[i]
    e.bar(steel,[u,v,w],[u,v-.47,w],.039)
   }
  }
 })
}

function bridge(e:Exhibit){
 // Individual planks are suspended from the safety lines and sway about their anchors.
 for(const s of [-1,1]){
  const z=-.94+s*.75
  e.bar(steel,[-4.34,8.94,z],[4.34,8.94,z],.083)
  e.pipe(coal,[[-4.31,7.13,z],[-2,6.83,z],[0,6.72,z],[2,6.83,z],[4.31,7.13,z]],.034)
  for(const h of [8.05,8.53]){
   const offset=-.94+s*2.71
   e.bar(indigo,[-4.86,h,offset],[4.86,h,offset],.113)
   if(h===8.05)e.bar(e.glow(0x68ebff),[-4.86,h-.109,offset],[4.86,h-.109,offset],.039)
   else for(let j=-5;j<=5;j++)e.bar(steel,[j*.86,h,offset],[j*.86,h-.5,offset],.038)
  }
 }
 for(let i=0;i<9;i++){
  const x=(i-4)*.835
  const drop=3.42-.518*(x/3.34)**2
  const plank=e.group(x,8.94,-.94,()=>{
   for(const s of [-1,1]){
    e.bar(navy,[0,0,s*.75],[0,-drop,s*.75],.026)
    e.disc(brass,0,-drop+.11,s*.75,.069,.2)
    e.disc(coal,0,.035,s*.75,.12,.22,true,12)
   }
   e.box(i%2?timber:0xf0af5d,0,-drop,0,.64,.18,1.754,.065)
   for(const s of [-1,1])e.box(copper,0,-drop,s*.754,.68,.195,.11)
  })
  e.motion(plank,t=>{plank.rotation.x=.043*Math.sin(t*2.14+i*.82)})
 }
 // Lower obstacle course. Each foot loop hangs independently at a different height.
 e.bar(steel,[-4.36,4.97,.04],[4.36,4.97,.04],.121)
 for(let i=-3;i<=3;i++){
  const x=i*1.03, y=2.44+.46*Math.cos(i*1.67)
  e.group(x,0,.04,()=>{
   for(const s of [-1,1]){
    e.bar(steel,[0,4.97,s*.38],[0,4.97,0],.074)
    e.bar(coal,[0,4.97,s*.4],[0,y+.8,s*.4],.046)
   }
   e.pipe(i%2?orange:gold,[[0,y+.91,-.4],[0,y+.086,-.396],[0,y,0],[0,y+.086,.396],[0,y+.91,.4]],.082)
   e.box(i%2?orange:gold,0,y,0,.395,.125,.86,.058)
  }).rotation.y=-.53
 }
}


function gauge(e:Exhibit){
 e.group(4.54,2.29,3.12,()=>{
  e.box(indigo,0,-1.94,0,4.39,.61,1.57,.19)
  e.box(copper,0,-1.69,0,3.89,.39,1.34,.12)
  for(const s of [-1,1]){
   e.pipe(brass,[[s*.75,-1.83,0],[s*1.87,-1.29,0],[s*1.68,.32,0],[s*.73,.36,0]],.105)
   e.disc(navy,s*1.625,-1.32,0,.185,.32)
  }
  const wheel=gear(e,0,0,0,1.89,brass,20)
  e.motion(wheel,t=>{wheel.rotation.z=t*.2})
  e.disc(navy,0,0,.27,1.417,.35,true,64)
  e.ring(copper,0,0,.471,1.353,.091)
  e.disc(cream,0,0,.465,1.248,.042,true,64)
  for(let j=-12;j<=12;j++){
   const a=j*.188
   e.box(j>8?red:coal,Math.sin(a)*1.02,Math.cos(a)*1.02,.495,j%4?.043:.089,j%4?.158:.3,.031).rotation.z=-a
  }
  e.sign('10 M',0,-.617,.488,1.064,.502,indigo)
  const needle=e.group(0,0,.54,()=>{
   e.taper(red,0,.535,0,.004,.11,1.155)
   e.box(red,0,-.11,0,.169,.41,.055)
  })
  e.motion(needle,t=>{needle.rotation.z=-.71-.35*Math.sin(2.65*t)})
  e.disc(coal,0,0,.602,.18,.176,true)
  e.disc(brass,0,0,.69,.106,.068,true)
 }).rotation.y=-.33
}

function trolley(e:Exhibit){
 const shuttle=e.group(0,8.31,1.77,()=>{
  e.box(orange,0,0,0,1.41,.51,.56,.15)
  for(const s of [-1,1]){
   e.disc(navy,s*.393,.04,.255,.208,.22,true,16)
   e.disc(silver,s*.393,.04,.378,.095,.06,true,12)
   e.bar(coal,[0,-.14,0],[s*.45,-1.1,0],.045)
   e.box(orange,s*.52,-1.16,0,.29,.19,.17,.064)
  }
  e.box(steel,0,-1.16,0,1.23,.113,.121,.052)
 })
 e.motion(shuttle,t=>{shuttle.position.x=2.91*Math.sin(t*1.175-.84)})
}

export function detective(e:Exhibit){
 platform(e,lilac,0x525268)
 for(const s of [-1,1])tower(e,s)
 e.box(orange,0,.134,.07,7.82,.22,7.96,.1)
 e.box(e.studio.material('safety mat',()=>new T.MeshStandardMaterial({color:gold,roughness:.79})),0,.238,.07,7.5,.059,7.62)
 e.sign('WUNPARK',-.19,.273,2.579,4.88,1.16,indigo).rotation.x=-PI/2
 bridge(e)
 trolley(e)
 gauge(e)
 e.group(-5.24,0,3.06,()=>{
  e.box(indigo,0,.834,0,3.66,1.6,1.03,.18)
  e.box(brass,0,1.713,0,3.79,.16,1.29,.07)
  e.box(navy,0,1.89,0,3.34,.45,.89,.078).rotation.x=.34
  for(const s of [-1,1]){
   e.disc(steel,s*1.24,2.14,0,.245,.214)
   e.disc(s===1?red:mint,s*1.24,2.289,0,.19,.143)
   e.ring(brass,s*1.32,.86,.517,.334,.055)
  }
  for(let j=-2;j<=2;j++){
   e.box(steel,j*.34,2.14,0,.186,.021,.54).rotation.x=.34
   e.box(j%2?orange:cream,j*.34,2.207,j%2?.1:-.16,.242,.138,.176,.043)
  }
  e.sign('CLUES',0,.853,.545,1.81,.685,cream)
 }).rotation.y=-.141
}
