import * as T from 'three'
import { Exhibit, Studio, lighting } from './studio'
import { timeRift } from './time-rift'
import { adventure } from './adventure'
import { detective } from './detective'
import { ark } from './ark'

const sets=[timeRift,adventure,detective,ark]
const angles=[
 [ .34,.35,1],
 [ .48,.52,1],
 [-.34,.385,1],
 [ .36,.47,1]
]

export type Frame={width:number;height:number;density:number;zone:number;seconds:number;turn:number}
export function makeStage(canvas:HTMLCanvasElement|OffscreenCanvas,pixelBudget=1750000){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 if(!context)return
 const studio=new Studio()
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(27,1,.1,100)
 const cleanupLight=lighting(scene,renderer)
 const exhibits:Exhibit[]=[]
 const showpiece=new T.Group()
 scene.add(showpiece)
 const shadow=new T.Mesh(new T.PlaneGeometry(24,18),new T.MeshBasicMaterial({
  transparent:true,map:studio.radial,color:0x000512,opacity:.65,depthWrite:false
 }))
 shadow.position.set(.36,-1.13,-.26)
 shadow.rotation.x=-Math.PI/2
 scene.add(shadow)
 let zone=-1
 let width=0,height=0,aspect=1,density=0

 function frame(){
  const object=exhibits[zone]
  // Frame the resting pose. Pausing or resizing midway through a cut must not change the crop.
  showpiece.rotation.set(0,0,0)
  showpiece.scale.setScalar(1)
  object.animate(0)
  const focus=new T.Vector3(0,3,0),direction=new T.Vector3(...angles[zone]).normalize()
  camera.position.copy(focus).addScaledVector(direction,37)
  camera.lookAt(focus)
  camera.updateMatrixWorld()
  // Fit the cutaway on both axes without widening the field of view on phones.
  const bounds=new T.Box3()
  const corners=new T.Vector3()
  showpiece.updateWorldMatrix(true,true)
  const matrix=new T.Matrix4()
  object.root.traverse(part=>{
   if(!(part instanceof T.Mesh))return
   if(!part.geometry.boundingBox)part.geometry.computeBoundingBox()
   const box=part.geometry.boundingBox!
   const project=()=>{
    matrix.premultiply(part.matrixWorld).premultiply(camera.matrixWorldInverse)
    for(let i=0;i<8;i++){
     corners.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).applyMatrix4(matrix)
     corners.multiplyScalar(-1/corners.z)
     bounds.expandByPoint(corners)
    }
   }
   if(part instanceof T.InstancedMesh){
    for(let i=0;i<part.count;i++){part.getMatrixAt(i,matrix);project()}
   }else{matrix.identity();project()}
  })
  const size=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3())
  aspect=size.x/size.y
  const half=Math.max(size.x/camera.aspect,size.y)*.532
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(half))
  camera.setViewOffset(width,height,mid.x/half*height/2,-mid.y/half*height/2,width,height)
  camera.updateProjectionMatrix()
 }
 function build(index:number){
  if(exhibits[index])return exhibits[index]
  const e=new Exhibit(studio,index)
  sets[index](e)
  e.batch()
  exhibits[index]=e
  return e
 }
 function prepare(index:number){
  if(exhibits[index])return
  const model=build(index)
  const materials=renderer.compile(model.root,camera,scene)
  for(const material of materials){
   if(material instanceof T.MeshBasicMaterial&&material.map)renderer.initTexture(material.map)
  }
 }
 function draw(state:Frame){
  const resized=width!==state.width||height!==state.height||density!==state.density
  const changed=zone!==state.zone
  if(resized){
   width=state.width; height=state.height; density=state.density
   renderer.setPixelRatio(Math.min(2,density,Math.sqrt(pixelBudget/(width*height))))
   renderer.setSize(width,height,false)
   camera.aspect=width/height
  }
  if(changed){
   zone=state.zone
   showpiece.clear()
   showpiece.add(build(zone).root)
  }
  if(resized||changed)frame()
  renderer.shadowMap.needsUpdate=true
  showpiece.rotation.y=state.turn*.48
  showpiece.scale.setScalar(1-Math.abs(state.turn)*.16)
  exhibits[zone].animate(state.seconds)
  renderer.render(scene,camera)
 }
 function dispose(){
  exhibits.forEach(e=>e.dispose())
  cleanupLight()
  shadow.geometry.dispose()
  shadow.material.dispose()
  studio.dispose()
  renderer.dispose()
 }
 return {draw,dispose,prepare,get aspect(){return aspect}}
}
