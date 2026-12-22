import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const matte = (color: number, roughness = .83) => new T.MeshStandardMaterial({color,roughness})
const brass = matte(0xd68855,.39)
const stone = matte(0x334c42)
const paper = matte(0xe8bd83)
const night = matte(0x172728)
const light = new T.MeshBasicMaterial({color:0xffd188})
const glow = new T.MeshBasicMaterial({color:0xffcb80,transparent:true,opacity:.18,depthWrite:false,blending:T.AdditiveBlending})
const sphere = new T.IcosahedronGeometry(1,2)

function mesh(group:T.Group, geometry:T.BufferGeometry, material:T.Material, x:number,y:number,z:number){
  const item=new T.Mesh(geometry,material)
  item.position.set(x,y,z)
  group.add(item)
  return item
}
function ball(group:T.Group,material:T.Material,x:number,y:number,z:number,a:number,b=a,c=a){
  const item=mesh(group,sphere,material,x,y,z)
  item.scale.set(a,b,c)
  return item
}
function bar(group:T.Group,material:T.Material,a:T.Vector3,b:T.Vector3,r:number){
  const m=mesh(group,new T.CylinderGeometry(r*.76,r,a.distanceTo(b),9),material,0,0,0)
  m.position.copy(a).lerp(b,.5)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())
  return m
}
function base(group:T.Group, radius:number, depth:number){
  for(let i=0;i<3;i++){
    const ring=mesh(group,new T.CylinderGeometry(radius-i*.12,radius+.20-i*.12,.36,72),[night,brass,stone][i],0,i*.3-.6,0)
    ring.scale.z=depth/radius
  }
}
function random(seed:number){
  return () => {seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
}

export function garden(){
  const group = new T.Group(), rng=random(82)
  base(group,4.2,3.1)
  const soil=matte(0x4c624c)
  ball(group,soil,0,.24,0,3.95,.48,2.84)
  const petalGeo=new T.SphereGeometry(1,16,10)
  const stalk=matte(0x5b7751), hues=[0xff9c78,0xc64e54,0xffca90,0xec7352,0xbb6066].map(c=>matte(c,.62))
  const plants:T.Group[]=[]
  for(let i=0;i<29;i++){
    const a=i*2.39996, radius=1.05+2.65*Math.sqrt(i/29)
    const stem=new T.Group()
    stem.position.set(Math.cos(a)*radius,.38,Math.sin(a)*radius*.69)
    group.add(stem)
    const h=.48+rng()*2.35
    const lean=new T.Vector3((rng()-.5)*.9,h,(rng()-.5)*.52)
    bar(stem,stalk,new T.Vector3(),lean,.025)
    for(let k=0;k<3;k++){
      const at=lean.clone().multiplyScalar(.28+k*.19)
      const leaf=ball(stem,stalk,at.x+(k%2?.23:-.23),at.y+.12,at.z,.44,.072,.20)
      leaf.rotation.z=k%2?.53:-.53
    }
    const flower=new T.Group()
    flower.position.copy(lean)
    flower.rotation.set(-.55-rng()*.72,0,rng()*Math.PI)
    stem.add(flower)
    const size=.20+rng()*.22
    for(let p=0;p<6;p++){
      const phi=p*Math.PI/3
      const piece=mesh(flower,petalGeo,hues[i%hues.length],Math.cos(phi)*size*.96,0,Math.sin(phi)*size*.96)
      piece.scale.set(size,.09,size*.49)
      piece.rotation.y=-phi
    }
    ball(flower,brass,0,.07,0,size*.63,.13,size*.63)
    plants.push(stem)
  }
  const stonePath=matte(0x9f8c72)
  for(let i=0;i<9;i++){
    const rock=ball(group,stonePath,.63*Math.sin(i*.61),.57,2.58-i*.58,.34,.10,.23)
    rock.rotation.y=i*.8
  }
  const arch = new T.CatmullRomCurve3([new T.Vector3(-1.1,.4,-.67),new T.Vector3(-1.1,2.9,-.67),new T.Vector3(0,3.68,-.67),new T.Vector3(1.1,2.9,-.67),new T.Vector3(1.1,.4,-.67)])
  mesh(group,new T.TubeGeometry(arch,40,.068,10,false),brass,0,0,0)
  const sun=ball(group,new T.MeshBasicMaterial({color:0xffc58d}),.1,3.23,-2.7,.65)
  return {group, animate(t:number){plants.forEach((stem,i)=>{stem.rotation.z=Math.sin(t*1.16+i*.42)*.063;stem.rotation.x=Math.cos(t*.9+i)*.044});sun.scale.setScalar(.65+.017*Math.sin(t))}}
}

export function tidalPool(){
  const group=new T.Group(),rng=random(215)
  base(group,4.55,3.3)
  const textureCanvas=document.createElement('canvas')
  textureCanvas.width=1024
  textureCanvas.height=256
  const context=textureCanvas.getContext('2d')!
  const ink=new T.CanvasTexture(textureCanvas)
  ink.colorSpace=T.SRGBColorSpace
  function write(word:string){
    context.clearRect(0,0,1024,256)
    context.font='bold 176px Georgia'
    context.fillStyle='#d2ecc4'
    context.textAlign='center'
    context.textBaseline='middle'
    context.fillText(word,512,128,950)
    ink.needsUpdate=true
  }
  const water=new T.ShaderMaterial({
    uniforms:{ink:{value:ink},time:{value:0},origin:{value:new T.Vector2(.5,.5)},at:{value:-8}},
    vertexShader:`
      varying vec2 coords;
      void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 coords;
      uniform sampler2D ink;
      uniform vec2 origin;
      uniform float time,at;
      void main(){
        vec2 uv=coords;
        float age=time-at;
        float d=length((uv-origin)*vec2(1.3,1.));
        float wave=sin(55.*(d-age*.32))*exp(-12.*abs(d-age*.32))*exp(-1.1*age);
        float wash=sin(uv.y*27.+sin(uv.x*18.+time)*1.2+time*.68)*.5+.5;
        vec3 tint=mix(vec3(.028,.18,.15),vec3(.16,.38,.31),wash*.41+uv.y*.32);
        vec2 letterUV=(uv-vec2(.5,.48))/vec2(.78,.39)+.5;
        letterUV.x+=wave*.037+sin(uv.y*39.+time)*.006;
        vec4 letter=texture2D(ink,letterUV);
        float stamp=step(0.,letterUV.x)*step(letterUV.x,1.)*step(0.,letterUV.y)*step(letterUV.y,1.);
        vec3 color=mix(tint,letter.rgb,letter.a*stamp*.82)+wave*.10+pow(wash,14.)*.035;
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const surface=mesh(group,new T.CircleGeometry(4.22,96),water,0,.205,0)
  surface.rotation.x=-Math.PI/2
  surface.scale.y=.69
  const rocks=[0x687361,0x896e5f,0x445b4c,0xb2a188].map(c=>matte(c))
  for(let i=0;i<51;i++){
    const a=2*Math.PI*i/51, r=4.28+rng()*.29
    const rock=ball(group,rocks[i%4],Math.cos(a)*r,.23,Math.sin(a)*r*.72,.26+rng()*.19,.16+rng()*.14,.23+rng()*.17)
    rock.rotation.set(rng()*.4,a,rng())
  }
  const fins=matte(0xf1aa74), swimmers:T.Group[]=[]
  for(let i=0;i<5;i++){
    const fish=new T.Group()
    group.add(fish);swimmers.push(fish)
    ball(fish,fins,0,0,0,.26,.095,.088)
    ball(fish,paper,-.26,0,0,.15,.024,.098)
    ball(fish,night,.145,.06,.024,.026)
  }
  return {group,surface,write,ripple(uv:T.Vector2){water.uniforms.origin.value.copy(uv);water.uniforms.at.value=water.uniforms.time.value},
    animate(t:number){
      water.uniforms.time.value=t
      swimmers.forEach((fish,i)=>{
        const a=t*(.39+i*.044)+i*2.4, r=1.95+i*.31
        fish.position.set(Math.cos(a)*r,.25,Math.sin(a)*r*.73)
        fish.rotation.y=Math.atan2(-Math.cos(a)*.73,-Math.sin(a))+.13*Math.sin(t*6+i)
      })
    }}
}

export function signalTower(){
  const group=new T.Group(),rng=random(359)
  base(group,4.35,3.24)
  for(let i=0;i<24;i++){
    const a=rng()*Math.PI*2,r=1.8+rng()*2.1
    const rock=ball(group,stone,Math.cos(a)*r,.22,Math.sin(a)*r*.72,.23+rng()*.54,.22+rng()*.72,.45)
    rock.rotation.y=a
  }
  const wall=matte(0xbd7c62)
  mesh(group,new T.CylinderGeometry(.74,1.32,3.5,12),wall,0,1.81,0)
  for(let i=0;i<9;i++){
    const ring=mesh(group,new T.TorusGeometry(1.29-i*.057,.026,8,36),brass,0,.25+i*.39,0)
    ring.rotation.x=Math.PI/2
  }
  const deck=mesh(group,new T.CylinderGeometry(1.25,1.08,.24,36),night,0,3.62,0)
  deck.rotation.y=.14
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    const x=Math.cos(a),z=Math.sin(a)
    bar(group,brass,new T.Vector3(x*1.17,3.7,z*1.17),new T.Vector3(x*1.17,4.05,z*1.17),.027)
    if(i%2===0)bar(group,brass,new T.Vector3(x*.69,3.7,z*.69),new T.Vector3(x*.69,4.83,z*.69),.054)
  }
  const guard=mesh(group,new T.TorusGeometry(1.17,.032,8,48),brass,0,4,0);guard.rotation.x=Math.PI/2
  mesh(group,new T.ConeGeometry(.97,.68,8),night,0,5.04,0)
  ball(group,brass,0,5.42,0,.13)
  const beacon=new T.Group();beacon.position.y=4.28;group.add(beacon)
  ball(beacon,light,0,0,0,.33,.45,.33)
  const beam=mesh(beacon,new T.CylinderGeometry(.48,.11,4.8,24,1,true),glow,2.56,.02,0)
  beam.rotation.z=-Math.PI/2
  const doorway=mesh(group,new RoundedBoxGeometry(.51,.83,.14,3,.08),night,0,.52,1.17)
  doorway.rotation.x=-.15
  for(let i=0;i<5;i++)mesh(group,new RoundedBoxGeometry(.75-i*.07,.12,.37,2,.04),paper,0,.12+i*.075,2.57-i*.26)
  return {group,animate(t:number){beacon.rotation.y=t*.57}}
}
