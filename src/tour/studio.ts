import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type XYZ=[number,number,number]
export type Finish=number|T.Material
export const navy=0x212d43, coal=0x101728, rubber=0x12131d, silver=0xb9c9d1, steel=0x60748a
export const brass=0xe8a353, copper=0xb75931, cream=0xfff3d7, orange=0xff5219, gold=0xffb31b
export const mint=0x19dcd8, teal=0x017783, red=0xdd2527, plum=0x5d3247
export const PI=Math.PI, tau=2*PI
const up=new T.Vector3(0,1,0)
const v=(p:XYZ)=>new T.Vector3(...p)
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0')

type Paint=(ctx:CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D)=>void
function canvasMap(width:number,height:number,paint:Paint){
 const canvas=typeof document==='undefined'
  ? new OffscreenCanvas(width,height)
  : Object.assign(document.createElement('canvas'),{width,height})
 paint(canvas.getContext('2d')!)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}

// Shared geometry and coatings keep all four scenes in one WebGL context.
export class Studio {
 private geometry=new Map<string,T.BufferGeometry>()
 private coatings=new Map<string,T.Material>()
 private maps=new Set<T.Texture>()
 shape(key:string,make:()=>T.BufferGeometry){
  if(!this.geometry.has(key))this.geometry.set(key,make())
  return this.geometry.get(key)!
 }
 material(key:string,make:()=>T.Material){
  if(!this.coatings.has(key))this.coatings.set(key,make())
  return this.coatings.get(key)!
 }
 surface(c:Finish){
  if(typeof c!=='number')return c
  return this.material('paint'+c,()=>{
   const metal=[silver,steel,brass,copper].includes(c)
   return new T.MeshStandardMaterial({color:c,roughness:metal?.29:c===rubber?.8:.37,metalness:metal?.68:c===rubber?0:.12})
  })
 }
 light(color:number){return this.material('light'+color,()=>new T.MeshBasicMaterial({color}))}
 texture(w:number,h:number,paint:Paint){
  const map=canvasMap(w,h,paint)
  this.maps.add(map)
  return map
 }
 radial=this.texture(128,128,ctx=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [n,a] of [[0,1],[.18,.76],[.48,.27],[.8,.04],[1,0]])g.addColorStop(n,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 })
 dispose(){
  this.geometry.forEach(g=>g.dispose())
  this.coatings.forEach(m=>m.dispose())
  this.maps.forEach(map=>map.dispose())
 }
}

export class Exhibit{
 readonly root=new T.Group()
 private parent=this.root
 private motions=new Map<T.Group,(t:number)=>void>()
 private serial=0
 constructor(readonly studio:Studio,readonly id:number){}
 animate(t:number){this.motions.forEach(fn=>fn(t))}
 motion(piece:T.Group,fn:(t:number)=>void){this.motions.set(piece,fn)}
 unique(make:()=>T.BufferGeometry){return this.studio.shape(this.id+'geom'+this.serial++,make)}
 glow(color:number){return this.studio.light(color)}
 group(x:number,y:number,z:number,build:()=>void){
  const group=new T.Group(),prev=this.parent
  prev.add(group);group.position.set(x,y,z);this.parent=group
  build()
  this.parent=prev
  return group
 }
 mesh(g:T.BufferGeometry,c:Finish,x:number,y:number,z:number,w=1,h=1,d=1){
  const m=new T.Mesh(g,this.studio.surface(c))
  m.position.set(x,y,z);m.scale.set(w,h,d)
  m.castShadow=m.receiveShadow=m.material instanceof T.MeshStandardMaterial
  this.parent.add(m)
  return m
 }
 box(c:Finish,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  const g=r?this.studio.shape(['box',w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,2,r)):
    this.studio.shape('cube',()=>new T.BoxGeometry())
  return r?this.mesh(g,c,x,y,z):this.mesh(g,c,x,y,z,w,h,d)
 }
 disc(c:Finish,x:number,y:number,z:number,r:number,h:number,front=false,segments=36){
  const g=this.studio.shape('can'+segments,()=>new T.CylinderGeometry(1,1,1,segments))
  const m=this.mesh(g,c,x,y,z,r,h,r)
  if(front)m.rotation.x=PI/2
  return m
 }
 taper(c:Finish,x:number,y:number,z:number,top:number,bottom:number,h:number){
  const g=this.studio.shape(['taper',top,bottom].join(),()=>new T.CylinderGeometry(top,bottom,1,32))
  return this.mesh(g,c,x,y,z,1,h,1)
 }
 oval(c:Finish,x:number,y:number,z:number,w:number,h=w,d=w){
  return this.mesh(this.studio.shape('sphere',()=>new T.SphereGeometry(1,24,16)),c,x,y,z,w,h,d)
 }
 ring(c:Finish,x:number,y:number,z:number,r:number,thick:number,flat=false){
  const g=this.studio.shape(['ring',r,thick].join(),()=>new T.TorusGeometry(r,thick,10,56))
  const m=this.mesh(g,c,x,y,z)
  if(flat)m.rotation.x=PI/2
  return m
 }
 bar(c:Finish,a:XYZ,b:XYZ,r:number,square=false){
  const mid=v(a).lerp(v(b),.5),delta=v(b).sub(v(a))
  const m=square?this.box(c,mid.x,mid.y,mid.z,2*r,delta.length(),2*r):
   this.disc(c,mid.x,mid.y,mid.z,r,delta.length(),false,10)
  m.quaternion.setFromUnitVectors(up,delta.normalize())
  return m
 }
 pipe(c:Finish,points:XYZ[],r:number,segments=32){
  const path=new T.CatmullRomCurve3(points.map(v))
  return this.mesh(this.unique(()=>new T.TubeGeometry(path,segments,r,r<.09?8:20)),c,0,0,0)
 }
 shadow(x:number,z:number,w:number,d:number,y=.014,opacity=.84){
  const m=this.studio.material('shade'+opacity,()=>new T.MeshBasicMaterial({color:0x0c0711,map:this.studio.radial,transparent:true,opacity,depthWrite:false}))
  this.mesh(this.studio.shape('plane',()=>new T.PlaneGeometry()),m,x,y,z,w,d).rotation.x=-PI/2
 }
 halo(color:number,x:number,y:number,z:number,size:number,strength=.36){
  const material=this.studio.material('glow'+color+':'+strength,()=>new T.SpriteMaterial({
   map:this.studio.radial,blending:T.AdditiveBlending,color,opacity:strength,depthWrite:false,transparent:true
  }))
  const s=new T.Sprite(material as T.SpriteMaterial)
  s.position.set(x,y,z);s.scale.setScalar(size);this.parent.add(s)
 }
 panel(key:string,x:number,y:number,z:number,w:number,h:number,paint:Paint){
  const m=this.studio.material('art'+key,()=>{
   const map=this.studio.texture(768,256,paint)
   return new T.MeshBasicMaterial({map,transparent:true,alphaTest:.04})
  })
  return this.mesh(this.studio.shape('plane',()=>new T.PlaneGeometry()),m,x,y,z,w,h)
 }
 sign(text:string,x:number,y:number,z:number,w:number,h:number,color=cream,bg?:number){
  return this.panel([text,color,bg,w,h].join(),x,y,z,w,h,ctx=>{
   if(bg!==undefined){ctx.fillStyle=hex(bg);ctx.fillRect(0,0,768,256)}
   ctx.font='italic 800 248px "Barlow Condensed", Impact, sans-serif'
   ctx.fillStyle=hex(color);ctx.textAlign='center'
   const data=ctx.measureText(text)
   ctx.translate(384,128);ctx.scale(.9*768/data.width,.74*256/(data.actualBoundingBoxAscent+data.actualBoundingBoxDescent))
   ctx.fillText(text,0,(data.actualBoundingBoxAscent-data.actualBoundingBoxDescent)*.5)
  })
 }


 // Batch static parts in the local space of their closest moving parent.
 batch(){
  this.root.updateMatrixWorld(true)
  for(const group of [this.root,...this.motions.keys()]){
   const byShape=new Map<string,T.Mesh[]>()
   const scan=(obj:T.Object3D)=>{
    for(const child of obj.children){
     if(child instanceof T.Group&&!this.motions.has(child))scan(child)
     if(!(child instanceof T.Mesh)||child instanceof T.InstancedMesh||child.material.transparent)continue
     const key=child.geometry.id+':'+child.material.id
     if(!byShape.has(key))byShape.set(key,[])
     byShape.get(key)!.push(child)
    }
   }
   scan(group)
   const inverse=group.matrixWorld.clone().invert()
   byShape.forEach(parts=>{
    if(parts.length<2)return
    const first=parts[0],batch=new T.InstancedMesh(first.geometry,first.material,parts.length)
    batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow
    parts.forEach((part,index)=>{
     batch.setMatrixAt(index,part.matrixWorld.clone().premultiply(inverse))
     part.removeFromParent()
    })
    group.add(batch)
   })
  }
 }
 dispose(){this.root.traverse(obj=>{if(obj instanceof T.InstancedMesh)obj.dispose()})}
}

// A compact, high-contrast studio reflection for the painted metal and chrome.
export function lighting(scene:T.Scene,renderer:T.WebGLRenderer){
 const room=new T.Scene()
 room.background=new T.Color(0x555e70)
 const plane=new T.PlaneGeometry()
 const panels:T.MeshBasicMaterial[]=[]
 function panel(pos:XYZ,w:number,h:number,c:number,intensity:number){
  const m=new T.MeshBasicMaterial({color:c})
  m.color.multiplyScalar(intensity);panels.push(m)
  const surface=new T.Mesh(plane,m)
  surface.position.set(...pos);surface.scale.set(w,h,1);surface.lookAt(0,0,0);room.add(surface)
 }
 panel([-4,6,3],5,4,0xffedda,5)
 panel([4,4,-5],6,1.5,0xbbedff,5)
 panel([0,1,6],7,.6,0xffdca5,2.6)
 panel([-6,0,0],1,4,0x79f4ff,2.8)
 panel([6,0,0],2,4,0xff8247,2.8)
 const gen=new T.PMREMGenerator(renderer)
 const env=gen.fromScene(room,.04,.1,30)
 scene.environment=env.texture
 scene.environmentIntensity=.65
 gen.dispose();plane.dispose();panels.forEach(m=>m.dispose())
 const sun=new T.DirectionalLight(0xffecd6,2.12)
 sun.position.set(-7,14,9)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:13,bottom:-10,near:.1,far:44})
 sun.shadow.mapSize.set(1536,1536)
 sun.shadow.normalBias=.021
 sun.shadow.bias=-.00028
 const rim=new T.DirectionalLight(0xb2eaff,2.55)
 rim.position.set(6,7,-8)
 const fill=new T.HemisphereLight(0xfff4e0,0xb3858d,.76)
 scene.add(sun,rim,fill)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 return ()=>{sun.shadow.dispose();env.dispose()}
}
