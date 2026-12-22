import * as T from 'three'
import {Exhibit,coal,navy,copper,steel,brass,orange,mint,plum,cream,red,gold,silver,rubber,PI,tau} from './studio'
import {platform,lamps} from './fixtures'

const amber=0xffb643, oak=0x94412b

function pin(e:Exhibit){
 const g=e.studio.shape('pin',()=>{
  const points=[
   [0,0],[.14,.007],[.16,.019],[.205,.117],[.216,.21],[.209,.311],[.165,.406],
   [.105,.557],[.086,.68],[.091,.754],[.128,.842],[.132,.902],[.109,.969],[.064,1.012],[0,1.024]
  ]
  return new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),24)
 })
 e.mesh(g,0xfff8e9,0,0,0)
 e.taper(red,0,.617,0,.097,.11,.065)
 e.disc(red,0,.718,0,.095,.055)
}

function lanes(e:Exhibit){
 e.group(-3.76,0,0,()=>{
  e.box(navy,0,.152,0,7.52,.27,10.02,.124)
  e.box(coal,0,1.94,-4.674,7.52,3.98,.55,.21)
  e.box(oak,0,3.98,-4.359,7.63,1.6,1.26,.24)
  e.box(brass,0,3.18,-3.76,7.4,.108,.18,.05)
  e.sign('BOWLING',0,3.99,-3.72,4.85,1.16,cream)
  for(const s of [-1,1]){
   e.group(s*3.031,3.461,-3.661,()=>pin(e)).rotation.z=-.32*s
   e.group(s*1.856,0,0,()=>{
    const maple=[0xe8ab5e,0xf0bf77,0xe8af65,0xf1c889,0xeab467]
    for(let j=-4;j<=4;j++){
     e.box(maple[4-Math.abs(j)],j*.315,.33,.3,.313,.127,9.05)
     if(j%2===0){
      e.box(coal,j*.288,.402,1.77+Math.abs(j)*.129,.106,.02,.106).rotation.y=PI/4
     }
    }
    for(const sign of [-1,1]){
     e.box(copper,sign*1.49,.319,.28,.11,.08,9.12)
     e.box(coal,sign*1.619,.289,.28,.194,.045,9.1)
     e.box(e.glow(s<0?mint:amber),sign*1.72,.37,.28,.064,.085,9.14)
    }
    e.box(oak,0,.406,3.39,2.84,.02,.066)
    e.box(orange,0,.257,4.942,3.57,.474,.19,.068)
    e.sign(s<0?'01':'02',0,.261,5.047,.58,.39,cream)
    e.box(navy,0,2.21,-4.28,3.395,1.317,.315,.125)
    e.panel('scores'+s,0,2.21,-4.103,3.2,1.131,ctx=>{
     ctx.fillStyle='#1c2035';ctx.fillRect(0,0,768,256)
     ctx.font='bold 90px "Barlow Condensed", sans-serif'
     ctx.textAlign='center'
     ;['1','2','3','4','5'].forEach((n,i)=>{
      ctx.fillStyle=s<0?'#2fc0bc':'#ff6d28'
      ctx.fillRect(i*154,0,144,114)
      ctx.fillStyle='#fff1db'
      ctx.fillText(n,70+i*154,90)
      ctx.fillText((s<0?['X','7 /','8 1','X','X']:['6 2','9 /','X','7 2','X'])[i],70+i*154,224)
     })
    })
    for(let row=0;row<4;row++)for(let col=0;col<=row;col++){
     const x=(col-row*.5)*.614, z=-1.91-row*.532
     const p=e.group(x,.399,z,()=>pin(e))
     if(s>0)continue
     e.motion(p,t=>{
      const impact=Math.max(0,t-2.99-row*.07-Math.abs(x)*.048)
      const f=1-Math.max(0,1-impact/.36)**2
      const dir=col-row*.5>0?1:-1
      p.position.x=x+dir*.21*f
      p.position.z=z-.311*f
      p.position.y=.399+.206*f+.083*Math.abs(Math.sin(impact*15))*Math.exp(-impact*5)
      p.rotation.order='YXZ'
      p.rotation.y=-dir*(.27+.31*row+.062*col)
      p.rotation.x=-f*PI*.5
     })
    }
    const ball=e.group(s*.389,.861,s>0?3.67:4.12,()=>{
     e.oval(s>0?0x166f8d:0xb32040,0,0,0,.464)
     for(const [x,y,z] of [[-.11,.29,.345],[.087,.34,.297],[.148,.169,.4]]){
      e.oval(rubber,x,y,z,.068)
     }
    })
    if(s<0)e.motion(ball,t=>{
     const d=Math.max(0,t-1.36)*3.44
     const traveled=5.47+Math.min(.88,(d-5.47)*.64)
     const distance=d<5.47?d:traveled
     ball.position.z=4.12-distance
     ball.position.x=-.389+.102*distance
     ball.rotation.x=-distance/.464
    })
   })
  }
  lamps(e,0,4.611,-3.69,6.88,amber,14)
  for(const x of [-3.71,0,3.71]){
   e.box(navy,x,.51,.27,.22,.46,9.28,.09)
   e.box(brass,x,.736,.27,.15,.043,9.1)
  }
 })
}


function stool(e:Exhibit,x:number,z:number){
 e.shadow(x,z,1.82,1.47,.029)
 e.taper(steel,x,.16,z,.26,.472,.233)
 e.disc(silver,x,.689,z,.095,1.044)
 e.ring(brass,x,.596,z,.351,.034,true)
 e.disc(copper,x,1.147,z,.419,.147)
 e.oval(plum,x,1.297,z,.467,.207,.467)
 e.ring(brass,x,1.251,z,.447,.021,true)
}
function cup(e:Exhibit,x:number,y:number,z:number){
 e.taper(orange,x,y+.267,z,.196,.143,.52)
 e.disc(cream,x,y+.54,z,.212,.078)
 e.bar(mint,[x,y+.56,z],[x+.095,y+.87,z],.027)
}
function microphone(e:Exhibit){
 e.disc(coal,0,.119,0,.574,.18)
 e.disc(steel,0,.242,0,.336,.086)
 e.disc(brass,0,1.332,0,.066,2.147)
 e.disc(coal,0,1.501,0,.139,.27)
 e.group(0,2.199,0,()=>{
  e.taper(navy,0,.152,0,.179,.088,.875)
  e.disc(brass,0,.546,0,.201,.131)
  e.oval(silver,0,.897,0,.334,.376,.334)
  e.ring(coal,0,.899,0,.334,.028,true)
  for(let i=-2;i<=2;i++)e.ring(steel,0,.895+i*.11,0,i===0?.331:Math.abs(i)===1?.32:.27,.011,true)
 }).rotation.z=.58
 e.pipe(rubber,[[0,2.44,0],[.21,1.776,-.16],[.25,.617,-.05],[.619,.09,-.32],[1.55,.062,-.19],[1.822,.063,-.8],[1.32,.07,-1.282]],.034)
}

function jukebox(e:Exhibit){
 e.box(plum,3.71,2.82,-4.361,7.598,5.66,.713,.295)
 e.box(coal,3.727,3.796,-3.909,6.693,3.08,.45,.174)
 e.sign('SHOWTIME',3.716,4.321,-3.642,5.629,1.266,0xffdd8b)
 lamps(e,3.724,5.145,-3.657,6.541,amber,14)
 for(let i=-11;i<=11;i++){
  const band=e.group(3.721+i*.243,2.656,-3.651,()=>{
   e.box(e.glow(i%3===1?0xffbb46:0xff643a),0,.5,0,.145,1,.021)
  })
  e.motion(band,t=>{band.scale.y=.15+.364*(1+Math.sin(t*5+i*.7))*(.33+.67*Math.cos(i*1.3)**2)})
 }
 for(const s of [-1,1]){
  e.group(3.66+3.555*s,0,-3.277,()=>{
   e.disc(copper,0,2.891,0,.252,5.592)
   for(let j=0;j<6;j++)e.disc(brass,0,j+.47,0,.285,.118)
   e.pipe(brass,[[0,5.4,0],[0,7.39,0],[-s*.567,7.86,.062],[-s*1.441,7.86,2.428]],.148)
  })
 }
 // Warm concentric ceiling fixture from the Showtime lounge.
 e.group(3.446,7.816,-.546,()=>{
  e.disc(coal,0,0,0,1.641,.388)
  e.disc(e.glow(amber),0,.186,0,1.475,.055)
  e.disc(brass,0,.272,0,.641,.206)
  e.disc(coal,0,.396,0,.401,.06)
  for(let j=0;j<3;j++)e.box(copper,0,0,0,5.9,.097,.097).rotation.y=PI*j/3
  e.ring(navy,0,0,0,2.765,.201,true)
  e.ring(brass,0,.06,0,2.561,.067,true)
  for(const s of [-1,1]){
   e.ring(e.glow(amber),0,s*.155,0,2.879,.045,true)
   e.ring(e.glow(cream),0,s*.172,0,1.635,.049,true)
  }
 })
 e.shadow(3.744,-1.47,8,4,.03)
 e.box(oak,3.75,1.009,-1.852,6.693,1.941,1.212,.235)
 for(let i=-14;i<=14;i++)e.box(copper,3.75+i*.209,1.014,-1.266,.132,1.811,.191,.055)
 for(const h of [.285,1.911])e.box(e.glow(amber),3.75,h,-1.252,6.243,.112,.299)
 e.box(coal,3.75,2.039,-1.84,7.133,.241,1.802,.117)
 e.box(brass,3.75,2.081,-1.84,7.152,.045,1.828)
 for(const s of [-1,1]){
  e.group(3.712+s*2.78,2.156,-1.868,()=>{
   e.box(navy,0,.656,0,.891,1.315,.755,.124)
   for(const [y,r] of [[.475,.332],[1.004,.178]]){
    e.disc(rubber,0,y,.384,r,.084,true)
    e.ring(brass,0,y,.446,r,.031)
    e.oval(steel,0,y,.475,r*.522,r*.522,r*.237)
   }
  })
  cup(e,3.821+s*1.535,2.157,-1.614)
 }
 for(const x of [2.42,4.038,5.66])stool(e,x,.332)
 e.group(1.378,0,2.965,()=>microphone(e)).rotation.y=.377
 e.shadow(1.377,2.96,2.66,2.66,.027)
 e.shadow(5.063,3.092,4.911,4.16,.026)
 e.taper(steel,5.063,.236,3.092,.369,.798,.392)
 e.disc(brass,5.063,.79,3.092,.209,1.196)
 e.disc(plum,5.063,1.473,3.092,1.458,.214)
 e.ring(brass,5.063,1.465,3.092,1.454,.045,true)
 e.disc(0xe69760,5.063,1.589,3.092,1.36,.063)
 cup(e,4.62,1.62,3.165)
 cup(e,5.45,1.62,2.85)
 for(const s of [-1,1])stool(e,5.11+s*1.812,3.091)
}
export function ark(e:Exhibit){
 platform(e,orange,0x562d37)
 lanes(e)
 jukebox(e)
}
