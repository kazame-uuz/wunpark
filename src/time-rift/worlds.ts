import * as T from 'three/webgpu'
import { box, colors, cylinder, gear, group, lamp, mesh, motorcycle, pipe, ring, sphere } from './park'

const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z)
const clamp = (p:number) => T.MathUtils.clamp(p,0,1)
const easeLocal = (a:number,b:number,p:number) => T.MathUtils.smoothstep(p,a,b)
const smooth = (a:number,b:number,p:number) => T.MathUtils.smoothstep(p,a,b)
const {blue,ink,pink,white,lime,mint,purple,orange,teal} = colors
const coral = 0xef7356
const cream = 0xfff1cd

export interface Sign {
  title: string
  at: T.Vector3
  scale: number
  fill?: string
  yaw?: number
  show: [number,number]
}

export interface RangeControls {
  launch: (camera:T.PerspectiveCamera) => void
  fly: (p:number,camera:T.PerspectiveCamera) => void
  reset: () => void
}

export interface World {
  id: string
  scene: T.Scene
  signs: Sign[]
  pose: (p:number,t:number,camera:T.PerspectiveCamera) => void
  range?: RangeControls
}

function world(fog:number, near:number, far:number, bright=2.3) {
  const scene = new T.Scene()
  scene.fog = new T.Fog(fog,near,far)
  scene.add(new T.HemisphereLight(0xfff6df,0xb08dee,bright))
  const sun = new T.DirectionalLight(0xffe5c4,2.25)
  sun.position.set(-12,18,7)
  const rim = new T.DirectionalLight(0xa6d6ff,1.2)
  rim.position.set(7,8,-14)
  scene.add(sun,rim)
  return scene
}

function route(points:number[][]) {
  const spline = new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)))
  spline.arcLengthDivisions=600
  return spline
}

function across(path:T.CatmullRomCurve3,p:number) {
  const tangent = path.getTangentAt(clamp(p))
  return V(-tangent.z,0,tangent.x).normalize()
}

function offset(path:T.CatmullRomCurve3,p:number,x=0,y=0) {
  return path.getPointAt(clamp(p)).addScaledVector(across(path,p),x).add(V(0,y,0))
}

function markAt(parent:T.Object3D,path:T.CatmullRomCurve3,p:number,x=0,y=0) {
  const item = group(parent)
  item.position.copy(offset(path,p,x,y))
  const dir = path.getTangentAt(clamp(p))
  item.rotation.y=Math.atan2(-dir.x,-dir.z)
  return item
}

function ribbon(parent:T.Scene,path:T.CatmullRomCurve3,left:number,right:number,y:number,color:number) {
  const positions:number[]=[]
  const indices:number[]=[]
  for(let i=0;i<=192;i++) {
    const p=i/192
    positions.push(...offset(path,p,left,y).toArray(),...offset(path,p,right,y).toArray())
    if(i<192) {
      const j=i*2
      indices.push(j,j+1,j+2,j+1,j+3,j+2)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  const surface=new T.Mesh(geom,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.75}))
  parent.add(surface)
}

function rail(parent:T.Scene,path:T.CatmullRomCurve3,x:number,y:number,color:number,radius:number) {
  const points=Array.from({length:100},(_,i)=>offset(path,i/99,x,y))
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),180,radius,9),color,0,0,0)
}

function road(scene:T.Scene,path:T.CatmullRomCurve3,width:number,surface:number,edge:number) {
  ribbon(scene,path,-width/2,width/2,-.26,edge)
  ribbon(scene,path,-width/2+.14,width/2-.14,0,surface)
  for(const side of [-1,1]) {
    rail(scene,path,side*(width/2-.12),-.14,edge,.20)
    rail(scene,path,side*(width/2-.22),.06,cream,.055)
    rail(scene,path,side*(width/2+.05),.61,edge,.067)
  }
  for(let i=1;i<49;i++) {
    const p=i/50
    const stripe=markAt(scene,path,p,0,.017)
    box(stripe,.10,.035,.64,cream,0,0,0,.018)
    for(const side of [-1,1]) box(stripe,.10,.61,.12,edge,side*(width/2+.05),.30)
  }
}

function portal(scene:T.Scene,path:T.CatmullRomCurve3,p:number,color:number,r=3.45) {
  const stand=markAt(scene,path,p,0,r-.25)
  ring(stand,r,.21,color)
  ring(stand,r-.25,.075,cream,0,0,.03)
  const accent=group(stand)
  gear(accent,r+.25,color,18)
  for(const side of [-1,1]) box(stand,.49,.88,.58,ink,side*(r-.18),-r+.31)
  return {stand,accent}
}

function cloud(scene:T.Scene,x:number,y:number,z:number,size:number) {
  const cluster=group(scene,x,y,z)
  cluster.scale.setScalar(size)
  for(const [a,b,c,r] of [[-1,0,0,1],[0,.44,.06,1.30],[1.1,.10,0,1.05],[.24,-.23,.24,1.35]]) {
    const puff=sphere(cluster,r,0xfff7ef,a,b,c)
    puff.scale.set(1.18,.66,.86)
  }
  return cluster
}

function island(scene:T.Scene,x:number,y:number,z:number,r:number,color:number) {
  const base=group(scene,x,y,z)
  mesh(base,new T.CylinderGeometry(r*.98,r*.15,r*1.05,9),0xc592b7,0,-r*.50,0)
  cylinder(base,r,.32,color,0,0,0,13)
  for(let i=0;i<4;i++) {
    const a=i*2.3999
    const trunk=group(base,Math.sin(a)*r*.57,.13,Math.cos(a)*r*.57)
    cylinder(trunk,.095,.72,coral,0,.35)
    const treetop=sphere(trunk,.48,i%2?0x8ae5c5:0xfbb4b8,0,.84)
    treetop.scale.y=1.35
  }
  return base
}

function passenger(parent:T.Object3D,suit:number,helmet:number) {
  const rider=group(parent,0,.55,-.08)
  box(rider,.45,.60,.35,suit,0,.37).rotation.x=-.24
  sphere(rider,.30,helmet,0,.80,-.09)
  box(rider,.48,.18,.09,ink,0,.82,.12)
  for(const side of [-1,1]) {
    const arm=box(rider,.12,.12,.33,suit,side*.22,.46,.16)
    arm.rotation.y=-side*.24
    box(rider,.12,.14,.24,helmet,side*.22,.44,.29)
    box(rider,.17,.32,.20,ink,side*.22,.02,.02).rotation.x=.45
  }
}

function skyway():World {
  const scene=world(0xc1e6fc,25,145)
  const track=route([[12,1,20],[7,1,7],[5,2,-5],[8,5,-17],[4,8,-28],[-8,9,-40],[-12,8,-52],[-4,6,-65],[1,4,-80]])
  road(scene,track,5.4,0xc6b5f8,coral)
  for(let i=0;i<30;i++) {
    const a=i*2.39996
    const x=Math.sin(a)*(11+i%5*5)+4
    cloud(scene,x,-5+(i%6)*1.35,15-i*2.95,1.45+i%4*.62)
  }
  for(let i=0;i<12;i++) {
    cloud(scene,Math.sin(i*2.4)*27,5.8+i%4*2.3,-29-i*4.8,.7+i%3*.38)
  }
  const islands=[
    island(scene,11,-1,-8,3.55,0xa9dfaa),island(scene,-6,1,-23,4.0,0xa7e7c3),
    island(scene,17,3,-31,3.3,0x9fdbab),island(scene,-18,5,-45,3.2,0x9ed5f0),
    island(scene,1,-4,4,4.2,0xf0bbd3),island(scene,22,1,-13,3.8,0x9bdec5),
    island(scene,-20,-1,-13,5,0xbce6ae),
  ]
  const balloons=Array.from({length:7},(_,i)=>{
    const item=group(scene,[-6,17,-16,11,-11,4,23][i],2.9+i%3*2.8,-12-i*6.2)
    const skin=sphere(item,1.12,[0xfa9868,0xf5a7c9,0x9da4fa,0x77e0d8][i%4])
    skin.scale.y=1.35
    ring(item,.94,.038,cream).rotation.x=Math.PI/2
    cylinder(item,.03,.80,cream,0,-1.48)
    box(item,.49,.34,.49,0xe7935f,0,-1.88)
    return item
  })
  const waygate=markAt(scene,track,.35,0,2.4)
  for(const side of [-1,1]) box(waygate,.39,2.64,.49,coral,side*2.7,-.90)
  box(waygate,5.7,1.06,.34,ink,0,.28)
  for(let s=-2;s<=2;s++) lamp(waygate,cream,s*.95,.92,.08,.64)
  const finish=portal(scene,track,.925,0xd383ed,3.30)

  const bike=group(scene)
  const body=motorcycle(bike,pink,0,0,false)
  bike.children[0].rotation.y=Math.PI
  passenger(body,0x5949cb,cream)
  const rival=group(scene)
  const rivalBody=motorcycle(rival,orange,0,0,false)
  passenger(rivalBody,0x248d95,0xebffff)
  rival.children[0].rotation.y=Math.PI

  return {
    id:'skyway',scene,
    signs:[{title:'SKYWAY',at:waygate.localToWorld(V(0,.29,.42)),scale:1.05,yaw:waygate.rotation.y,show:[0,.55]},
      {title:'GO!',at:finish.stand.localToWorld(V(0,2.88,.12)),scale:1.32,yaw:finish.stand.rotation.y,show:[.51,.98]}],
    pose(p,t,camera) {
      const ride=T.MathUtils.lerp(.13,.941,Math.pow(p,1.15))
      bike.position.copy(offset(track,ride,-.43,.045))
      const direction=track.getTangentAt(ride)
      bike.rotation.set(.10*direction.y,Math.atan2(-direction.x,-direction.z),direction.x*.21)
      body.rotation.z=.036*Math.sin(t*8)
      const other=Math.min(.996,ride+.071)
      rival.position.copy(offset(track,other,1.22,.045))
      const rivalDir=track.getTangentAt(other)
      rival.rotation.y=Math.atan2(-rivalDir.x,-rivalDir.z)
      const release=smooth(0,.29,p)
      const dive=smooth(.81,1,p)
      const along=ride-T.MathUtils.lerp(.067,.064,release)+dive*.105
      camera.position.copy(offset(track,along,T.MathUtils.lerp(-4.9,-.58,release),T.MathUtils.lerp(4.75,1.75,release)+dive*.90))
      const look=offset(track,ride+.16+.10*dive,T.MathUtils.lerp(-1.15,0,release),T.MathUtils.lerp(.60,1.45,release))
      camera.lookAt(look)
      camera.rotateZ(Math.sin(p*13)*.08*release*(1-dive))
      balloons.forEach((balloon,i)=>{balloon.rotation.z=.12*Math.sin(t*.7+i)})
      islands[0].position.y=-1+Math.sin(t*.95)*.20
      finish.accent.rotation.z=t*.22
    },
  }
}

function overdrive():World {
  const scene=world(0xfba28e,13,108,2.0)
  const track=route([[0,0,11],[0,0,-8],[0,0,-30],[-2,.1,-49],[4,2,-68],[7,3,-89],[0,2,-109]])
  road(scene,track,9.0,0x4a3f73,0xf7847f)
  box(scene,175,1,180,0xf19d86,0,-1.7,-63)
  const facades=[0x907bdc,0xec9aad,0x5b83bc,0xb39cee,0xf0a47c]
  const windows:T.Vector3[]=[]
  const coolWindows:T.Vector3[]=[]
  for(const side of [-1,1]) {
    for(let block=0;block<17;block++) {
      const p=.02+block*.055
      const tower=offset(track,p,side*(8.2+block%3*.75),0)
      const height=7+(block*11+(side+1)*3)%17
      const width=3.3+block%3*.6
      const front=tower.z+2.18
      box(scene,width,height,4.3,facades[(block+(side+1))%5],tower.x,height*.5-1.6,tower.z,.13)
      box(scene,width+.25,.37,4.45,ink,tower.x,height-1.46,tower.z,.08)
      box(scene,width*.45,1.0,2.1,facades[(block+2)%5],tower.x,height-1.05,tower.z)
      if(block%4===0) {
        cylinder(scene,.04,2.2,ink,tower.x,height+.20,tower.z,10)
        lamp(scene,coral,tower.x,height+1.35,tower.z)
      }
      for(let row=0;row<Math.floor((height-1.3)/1.20);row++) {
        for(let col=-1;col<=1;col++) {
          if((row+block+col*3)%7===0) continue
          const points=(row+col+block)%4===0?coolWindows:windows
          points.push(V(tower.x+col*width*.27,row*1.20-.22,front))
        }
      }
      const back=offset(track,p,side*(17+block%4*2.4),0)
      const backHeight=12+(block*7)%18
      box(scene,4.6,backHeight,5.1,facades[(block+3)%5],back.x,backHeight*.5-1.7,back.z,.13)
      for(let row=0;row<Math.floor(backHeight/1.5)-1;row++) {
        coolWindows.push(V(back.x-1,row*1.5,back.z+2.58),V(back.x+1,row*1.5,back.z+2.58))
      }
      if(block%2===0) {
        const streetlight=markAt(scene,track,p,side*4.82,-.04)
        box(streetlight,.13,3.45,.15,ink,0,1.68)
        box(streetlight,.82,.11,.25,ink,-side*.34,3.35)
        box(streetlight,.42,.06,.16,cream,-side*.56,3.28)
      }
    }
  }
  for(const [points,color] of [[windows,0xffecbc],[coolWindows,0xa8ecfa]] as const) {
    const panes=new T.InstancedMesh(new T.BoxGeometry(.56,.63,.055),new T.MeshBasicMaterial({color}),points.length)
    const transform=new T.Matrix4()
    points.forEach((point,i)=>panes.setMatrixAt(i,transform.makeTranslation(point.x,point.y,point.z)))
    scene.add(panes)
  }
  const finishGate=markAt(scene,track,.862)
  const raceRed=0xf24f70
  for(const side of [-1,1]) {
    box(finishGate,.54,5.10,.70,raceRed,side*4.14,2.75)
    box(finishGate,.83,.36,.93,ink,side*4.14,.18)
    for (let i=0;i<3;i++) {
      box(finishGate,.55,.13,.02,cream,side*4.14,.64+i*.29,.365,.01).rotation.z=side*.32
    }
  }
  box(finishGate,8.82,1.26,.65,ink,0,5.16)
  box(finishGate,8.80,.105,.67,raceRed,0,5.77)
  box(finishGate,5.88,.15,.68,raceRed,0,4.56)
  for(const side of [-1,1]) {
    for(let col=0;col<3;col++) {
      for(let row=0;row<3;row++) {
        box(finishGate,.40,.29,.025,(row+col)%2===0?cream:ink,side*(3.05+col*.41),4.89+row*.295,.345,.01)
      }
    }
  }
  for(let row=0;row<3;row++) {
    for(let col=0;col<14;col++) {
      const tile=markAt(scene,track,.857+row*.0042,(col-6.5)*.58,.055)
      box(tile,.577,.035,.49,(row+col)%2===0?cream:ink,0,0,0,.011)
    }
  }
  const out=portal(scene,track,.927,orange,3.94)
  const cockpit=group(scene)
  box(cockpit,3.6,.62,1.13,0x443588,0,-.74,-1.56,.23)
  box(cockpit,3.2,.10,.22,0x9f96f4,0,-.45,-1.16)
  box(cockpit,.81,.25,.08,ink,0,-.45,-1.11)
  box(cockpit,.65,.13,.06,mint,0,-.45,-1.053)
  const strap=group(cockpit,0,-.62,-1.05)
  strap.scale.setScalar(.79)
  ring(strap,.37,.073,ink)
  box(strap,.60,.08,.07,0x9988e0)
  box(strap,.21,.18,.10,ink)
  for(const side of [-1,1]) box(cockpit,.60,.58,1.5,pink,side*1.61,-.57,-1.31,.27)
  return {
    id:'overdrive',scene,
    signs:[{title:'OVERDRIVE',at:finishGate.localToWorld(V(0,5.30,.365)),scale:.91,yaw:finishGate.rotation.y,show:[.55,.94]},
      {title:'FINISH',at:finishGate.localToWorld(V(0,4.80,.365)),scale:.44,fill:'#ffc299',yaw:finishGate.rotation.y,show:[.55,.94]}],
    pose(p,t,camera) {
      const s=T.MathUtils.lerp(.025,.984,p*p*(2-p))
      const end=smooth(.77,.99,p)
      camera.position.copy(offset(track,s,Math.sin(p*11)*.7*(1-end),1.7+.40*(1-smooth(0,.28,p))+end*1.77))
      camera.lookAt(offset(track,s+.11+.15*end,0,1.58+end*1.89))
      camera.rotateZ(.07*Math.sin(p*12)*(1-end))
      cockpit.visible=end<.99
      cockpit.position.copy(camera.position)
      cockpit.quaternion.copy(camera.quaternion)
      cockpit.translateY(-end*1.4)
      strap.rotation.z = Math.sin(p*12)*.31
      out.accent.rotation.z=-t*.27
    },
  }
}

function lounge(parent:T.Object3D) {
  const terrace=group(parent,3.65,.05,2.65)
  box(terrace,6.0,.24,4.1,0xac97f2,0,-.15,0,.12)
  for(const [x,z] of [[-.75,.65],[.95,.40],[-.14,-.92]]) {
    cylinder(terrace,.31,.14,0x7861bb,x,.06,z,16)
    box(terrace,.74,.17,.62,0xf38baa,x,.47,z)
    box(terrace,.73,.44,.14,0xf38baa,x,.68,z-.29)
    cylinder(terrace,.10,.38,white,x,.28,z,12)
  }
  cylinder(terrace,.52,.11,cream,.06,.85,.12,24)
  cylinder(terrace,.12,.67,ink,.06,.47,.12,16)
  cylinder(terrace,.10,.23,mint,.10,1.02,.02,16)
  cylinder(terrace,.02,.16,cream,.12,1.19,.03,10)

  function visitor(x:number,z:number,seated:boolean,shirt:number,skin:number) {
    const actor=group(terrace,x,seated?.50:0,z)
    box(actor,.32,.39,.25,shirt,0,seated?.24:.57,0,.12)
    const head=group(actor,0,seated?.60:.93)
    sphere(head,.18,skin)
    sphere(head,.182,ink,0,.054,-.053).scale.set(1,.73,.90)
    for(const side of [-1,1]) lamp(head,ink,side*.064,.008,.170,.19)
    const arms=[-1,1].map(side=>{
      const pivot=group(actor,side*.19,seated?.30:.64)
      box(pivot,.112,.28,.11,shirt,0,-.10)
      sphere(pivot,.066,skin,0,-.249)
      return pivot
    })
    const legs=[-1,1].map(side=>{
      const hip=group(actor,side*.09,seated?.03:.34)
      box(hip,.13,.28,.12,ink,0,-.10)
      box(hip,.14,.10,.20,cream,0,-.25,.032)
      hip.rotation.x=seated?-1.33:0
      if(seated) box(hip,.12,.13,.27,ink,0,-.22,-.06)
      return hip
    })
    return {actor,head,arms,legs}
  }
  const sipping=visitor(-.75,.65,true,blue,0xe4a479)
  sipping.actor.rotation.y=1.10
  const mug=cylinder(sipping.arms[1],.083,.15,orange,0,-.26,.06,16)
  ring(mug,.058,.016,cream,.083,0,0)
  const listener=visitor(.95,.40,true,mint,0xf5c399)
  listener.actor.rotation.y=-1.16
  const talking=visitor(-.14,-.92,true,pink,0xbd7859)
  talking.actor.rotation.y=.37
  const walker=visitor(2.20,1.12,false,purple,0xfac18f)
  return (t:number)=>{
    sipping.arms[1].rotation.x=-.25-1.42*Math.pow((Math.sin(t*.91)+1)*.5,3)
    sipping.head.rotation.x=Math.sin(t*.91)*.10
    talking.arms[0].rotation.x=-.65+.52*Math.sin(t*2.8)
    talking.arms[0].rotation.z=-.38+.24*Math.sin(t*2.1)
    listener.head.rotation.x=.16*Math.sin(t*2.0)
    listener.head.rotation.y=.20*Math.sin(t*.94)
    walker.actor.position.set(2.03+.50*Math.cos(t*.79),.02+.03*Math.abs(Math.sin(t*6)),.95+.56*Math.sin(t*.79))
    walker.actor.rotation.y=Math.atan2(-.50*Math.sin(t*.79),.56*Math.cos(t*.79))
    walker.legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(t*6+i*Math.PI)*.52})
    walker.arms.forEach((arm,i)=>{arm.rotation.x=-Math.sin(t*6+i*Math.PI)*.42})
  }
}
function clockwork():World {
  const scene=world(0xdfb9f8,17,98,2.25)
  const path=route([[1,3,16],[1,2.4,12],[5,2.9,6],[8,4,0],[7,5.7,-5],[2.45,6.15,-9.4],[-2.65,6.50,-13.75],[-5.4,6.60,-16.2],[-6.50,6.66,-17.58]])
  const dais=group(scene,0,-1,-2)
  cylinder(dais,7.2,1.75,0x7053c8,0,-.61,0,64)
  cylinder(dais,7.1,.25,pink,0,.36)
  cylinder(dais,6.8,.25,cream,0,.56)
  cylinder(dais,5.45,.21,0xcdb9fe,0,.79)
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6
    const pillar=group(dais,Math.sin(a)*6.43,.72,Math.cos(a)*6.43)
    cylinder(pillar,.28,.80,purple,0,.19)
    lamp(pillar,lime,0,.65,0,1.6)
  }
  for (const side of [-1,1]) {
    pipe(scene,[[side*4.8,.50,1.95],[side*4.95,1.25,.85],[side*4.86,1.48,-.8],[side*4.03,1.47,-2.65],[side*3.66,.55,-3.4]],mint,.13)
  }
  const machine=group(scene,0,3.3,-2)
  const outer=group(machine)
  gear(outer,3.0,orange,20)
  const middle=group(machine,0,0,.13)
  gear(middle,2.4,pink,16)
  const center=group(machine,0,0,.25)
  ring(center,1.92,.13,mint)
  ring(center,1.52,.085,cream).rotation.x=.65
  ring(center,1.27,.12,purple).rotation.y=.56
  const core=sphere(center,.90,0xfeb974)
  core.scale.set(1,1,.76)
  const animateLounge=lounge(scene)

  const floatGears=Array.from({length:8},(_,i)=>{
    const a=i*2.3999
    const g=group(scene,Math.sin(a)*(10+i%2*2),3+i%4*1.55,-3+Math.cos(a)*10)
    gear(g,.64+i%3*.19,[pink,blue,orange,mint][i%4],12)
    g.rotation.y=i*.44
    return g
  })
  for(let i=0;i<15;i++) cloud(scene,Math.sin(i*2.4)*(12+i%4*3),-3+i%3,-i*2.8,1.3+i%4*.42)
  const exitPath=route([[-5.4,4.42,-6.7],[-5.4,4.42,-16.2],[-5.4,4.42,-20.2]])
  const exit=portal(scene,exitPath,9.5/13.5,0xa265ec,2.43)
  const throughPortal=V(-12.5,6.9,-24.4)
  return {
    id:'clockwork',scene,
    signs:[
      {title:'NEON ALLEY',at:exit.stand.localToWorld(V(0,2.93,.09)),scale:.85,fill:'#533696',yaw:exit.stand.rotation.y,show:[.49,.79]}],
    pose(p,t,camera) {
      const s=T.MathUtils.lerp(.015,.998,p)
      camera.position.copy(path.getPointAt(s))
      const turn=smooth(.43,.69,p)
      const loungeFrame=easeLocal(.015,.16,p)*(1-easeLocal(.24,.46,p))
      camera.position.lerp(V(4.75,4.85,13.8),loungeFrame*.87)
      const look=V(0,3.65,-2)
      look.lerp(V(.93,2.61,-.60),loungeFrame*.92)
      const lead=path.getPointAt(clamp(s+.24))
      lead.lerp(throughPortal,smooth(.72,.92,p))
      look.lerp(lead,turn)
      camera.lookAt(look)
      camera.rotateZ(Math.sin(p*12)*.055*(1-turn))
      outer.rotation.z=t*.31+p*2.2
      middle.rotation.z=-t*.43-p*1.6
      center.rotation.y=Math.sin(t*.9+p*4)*.8
      animateLounge(t)

      floatGears.forEach((g,i)=>{g.rotation.z=t*(i%2?.4:-.32)+p*2})
      exit.accent.rotation.z=t*.20
    },
  }
}

function cardboardTarget(scene:T.Scene,x:number,z:number) {
  const base=group(scene,x,0,z)
  box(base,1.18,.17,.80,0x4b3976,0,.05,.10)
  box(base,.24,.65,.25,0x9d744f,0,.32,0,.024)
  const card=group(base,0,.47)
  const outline=new T.Shape()
  outline.moveTo(-.51,0)
  outline.lineTo(-.48,1.53)
  outline.lineTo(-.82,1.02)
  outline.lineTo(-1.00,1.10)
  outline.lineTo(-.78,2.32)
  outline.quadraticCurveTo(-.66,2.64,-.31,2.67)
  outline.lineTo(-.28,2.88)
  outline.quadraticCurveTo(-.43,3.07,-.38,3.29)
  outline.quadraticCurveTo(-.36,3.64,0,3.64)
  outline.quadraticCurveTo(.36,3.64,.38,3.29)
  outline.quadraticCurveTo(.43,3.07,.28,2.88)
  outline.lineTo(.31,2.67)
  outline.quadraticCurveTo(.66,2.64,.78,2.32)
  outline.lineTo(1.00,1.10)
  outline.lineTo(.82,1.02)
  outline.lineTo(.48,1.53)
  outline.lineTo(.51,0)
  outline.closePath()
  mesh(card,new T.ExtrudeGeometry(outline,{depth:.065,bevelEnabled:true,bevelThickness:.016,bevelSize:.016,bevelSegments:1,curveSegments:9}),0xcf9c69,0,0,0)
  return card
}
function alley():World {
  const scene=world(0x5943a6,28,138,1.64)
  const path=route([[0,2.2,15],[0,2.2,7],[1.75,2.6,-1],[-.8,3.05,-9],[0,2.75,-15]])
  const shotHeight=2.75
  const targetZ=-41
  const exitZ=-57
  const laneEnd=-67
  const targetPoint=V(0,shotHeight,targetZ)
  const station=V(0,shotHeight,-13.2)
  const laneStart=21
  const laneLength=laneStart-laneEnd
  const laneMiddle=(laneStart+laneEnd)/2
  box(scene,14,1.1,laneLength,0x2c2259,0,-.70,laneMiddle)
  for(let x=-6;x<=6;x++) box(scene,.028,.025,laneLength,0x795db9,x,-.125,laneMiddle)
  for(let z=18;z>laneEnd;z-=2.3) box(scene,13,.028,.025,0x795db9,0,-.122,z)
  for(const side of [-1,1]) {
    box(scene,.075,.042,laneLength-10,side===1?pink:mint,side*5.62,-.093,laneMiddle)
    for(let z=-12;z>exitZ;z-=4) box(scene,.62,.042,.095,cream,side*4.87,-.089,z)
  }
  for(let i=0;11-i*5.7>laneEnd;i++) {
    const z=11-i*5.7
    for(const side of [-1,1]) {
      const pillar=group(scene,side*6.2,0,z)
      box(pillar,.7,7.7,.67,0x65479f,0,3.8)
      box(pillar,.15,5.9,.07,i%2?0xff79c5:0x68ffe3,-side*.30,3.65,.37)
      box(pillar,.66,.26,1.4,0x473681,0,.14)
      box(pillar,.11,.10,1.31,i%2?mint:pink,-side*.52,.27)
    }
    box(scene,12.8,.27,.58,i%2?pink:mint,0,7.6,z)
  }
  const showpiece=group(scene,0,shotHeight,exitZ)
  gear(showpiece,2.35,0xc782e4,20)
  ring(showpiece,2.10,.12,mint,0,0,.15)
  const centerTarget=cardboardTarget(scene,0,targetZ)
  for(const x of [-4.30,4.30]) cardboardTarget(scene,x,targetZ)
  const blaster=group(scene)
  const toy=group(blaster,.55,-.37,-1.56)
  const shell=0xf5f1ff
  const alloy=0x354872
  const emitter=group(toy,0,.045,-.85)
  box(toy,.42,.36,.71,alloy,0,.01,-.16,.12)
  box(toy,.44,.15,.74,shell,0,.16,-.19,.067)
  box(toy,.37,.14,.48,shell,0,-.13,-.02,.065)
  box(toy,.26,.23,.25,purple,0,.02,.17,.075)
  box(toy,.19,.34,.21,alloy,0,-.24,.06,.075).rotation.x=-.24
  const hand=box(toy,.25,.20,.23,0xf9bb97,.065,-.25,.13,.10)
  hand.rotation.x=-.24
  box(toy,.25,.21,.48,purple,.08,-.31,.31,.08).rotation.x=.28
  cylinder(emitter,.154,.42,alloy,0,0,.10,12).rotation.x=Math.PI/2
  for(let i=0;i<4;i++) {
    const z=.25-i*.086
    ring(emitter,.162,.016,i%2?mint:cream,0,0,z)
  }
  ring(emitter,.19,.035,shell,0,0,-.15)
  ring(emitter,.124,.024,mint,0,0,-.177)
  cylinder(emitter,.084,.031,ink,0,0,-.18,16).rotation.x=Math.PI/2
  for(const side of [-1,1]) {
    const rail=box(toy,.083,.11,.67,shell,side*.205,.066,-.44,.027)
    rail.rotation.y=side*.09
    box(toy,.041,.045,.38,mint,side*.231,.072,-.26,.016)
    for(let i=0;i<3;i++) box(toy,.037,.039,.052,i===2?lime:mint,side*.219,.166,.018-i*.077,.014)
  }
  const nozzle=group(emitter,0,0,-.21)
  lamp(nozzle,mint,0,0,0,.59)
  const muzzlePulse=ring(nozzle,.20,.023,mint)
  muzzlePulse.visible=false

  const pellet=group(scene)
  const core=new T.Mesh(new T.SphereGeometry(.14,20,12),new T.MeshBasicMaterial({color:0xc7fffa}))
  core.scale.set(.89,.89,2.14)
  const crystal=new T.Mesh(new T.OctahedronGeometry(.19),new T.MeshBasicMaterial({color:0x5fdaff,transparent:true,opacity:.42,depthWrite:false}))
  crystal.position.z=-.02
  crystal.scale.z=1.55
  pellet.add(core,crystal)
  const bands=group(pellet)
  ring(bands,.205,.019,cream,0,0,.026).rotation.y=.63
  ring(bands,.187,.017,mint,0,0,.066).rotation.x=-.51
  const trails=Array.from({length:3},(_,i)=>{
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(54),3))
    const line=new T.Line(geometry,new T.LineBasicMaterial({color:i===0?0xc9fff5:i===1?0x64f3fa:0xe6a7ff,transparent:true,opacity:.73,depthWrite:false,blending:T.AdditiveBlending}))
    line.frustumCulled=false
    scene.add(line)
    return line
  })
  const launchPosition=V()
  const launchRotation=new T.Quaternion()
  let flight:T.LineCurve3|undefined
  let impact=0
  const liftDuration=.105
  const range:RangeControls={
    launch(camera){
      launchPosition.copy(camera.position)
      launchRotation.copy(camera.quaternion)
      const origin=V(0,shotHeight,station.z-2.62)
      flight=new T.LineCurve3(origin,V(0,shotHeight,laneEnd))
      impact=(origin.z-targetZ)/(origin.z-laneEnd)
    },
    fly(p,camera){
      if(!flight) return
      const charge=easeLocal(0,liftDuration,p)
      toy.position.x*=1-charge
      toy.position.y=T.MathUtils.lerp(toy.position.y,-.045,charge)
      toy.rotation.y*=1-charge
      if(p<liftDuration) return
      const u=clamp((p-liftDuration)/(1-liftDuration))
      const point=flight.getPointAt(u)
      const direction=flight.getTangentAt(u)
      pellet.position.copy(point)
      pellet.lookAt(point.clone().sub(direction))
      pellet.visible=true
      bands.rotation.z=u*35
      for(const [i,line] of trails.entries()) {
        const attribute=line.geometry.getAttribute('position')
        for(let j=0;j<attribute.count;j++) {
          const fraction=j/(attribute.count-1)
          const pos=flight.getPointAt(Math.max(0,u-fraction*.058))
          attribute.setXYZ(j,pos.x+(i-1)*.052,pos.y+(i===1?.035:-.027),pos.z)
        }
        attribute.needsUpdate=true
        line.visible=u>.013
      }
      const chase=easeLocal(.012,.16,u)
      blaster.visible=u<.052
      toy.position.z=-1.56+Math.sin(Math.PI*easeLocal(0,.064,u))*.27
      muzzlePulse.visible=u<.052
      muzzlePulse.scale.setScalar(1+12*u)
      centerTarget.rotation.x=-Math.PI*.52*easeLocal(impact,impact+.12,u)
      camera.position.copy(flight.getPointAt(Math.max(0,u-.072)))
      camera.position.add(V(.32,.42,0))
      camera.position.lerp(launchPosition,1-chase)
      const lead=flight.getPointAt(Math.min(1,u+.082))
      if(u+.082>=1) lead.add(V(0,0,-5*easeLocal(.90,1,u)))
      camera.lookAt(lead)
      camera.quaternion.slerp(launchRotation,1-chase)
    },
    reset(){
      flight=undefined
      pellet.visible=false
      muzzlePulse.visible=false
      trails.forEach(trail=>{trail.visible=false})
      centerTarget.rotation.x=0
      toy.position.z=-1.56
    },
  }
  range.reset()
  const gems=Array.from({length:16},(_,i)=>{
    const bit=mesh(scene,new T.OctahedronGeometry(.13+i%3*.09),[mint,pink,lime][i%3],Math.sin(i*2.4)*4.3,1+i%5*.94,4-i*2.85)
    return bit
  })
  return {
    id:'alley',scene,range,
    signs:[{title:'TARGET ZONE',at:V(0,5.17,-18),scale:1.05,show:[0,.60]},
      {title:'RIFT EXIT',at:V(0,5.42,exitZ+.35),scale:1.3,show:[.48,1]}],
    pose(p,t,camera) {
      const approach=easeLocal(0,.71,p)
      const s=T.MathUtils.lerp(.015,.385,approach)
      camera.position.copy(path.getPointAt(s))
      const focus=offset(path,s+.18,Math.sin(p*10)*(1-approach),.10)

      const docking=easeLocal(.44,.72,p)

      camera.position.lerp(station,docking)
      camera.lookAt(focus.lerp(targetPoint,docking))
      camera.rotateZ(Math.sin(p*7)*.04*(1-approach))
      blaster.visible=p>.46
      blaster.position.copy(camera.position)
      blaster.quaternion.copy(camera.quaternion)
      toy.position.x=Math.min(.58,camera.aspect*.59)
      toy.position.y=-.39-(1-docking)*.64
      toy.rotation.y=.12
      showpiece.rotation.z=-t*.21
      gems.forEach((gem,i)=>{gem.rotation.set(t*.24+i,t*.53,0);gem.position.y=1+i%5*.94+Math.sin(t*2+i)*.24})
    },
  }
}

export function buildJourney() {
  return [skyway(),overdrive(),clockwork(),alley()]
}
