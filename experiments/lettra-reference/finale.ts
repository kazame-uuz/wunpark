import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

const assets = '/lettra-reference/'
export async function createFinale(){
  const mount=document.querySelector<HTMLElement>('#televisions')!
  const input=document.querySelector<HTMLInputElement>('#terminal')!
  const draco=new DRACOLoader().setDecoderPath(assets+'draco/')
  let gltf
  try{
    gltf=await new GLTFLoader().setDRACOLoader(draco).loadAsync(assets+'models/compressed/tv-stack-flying-next_4.glb')
  }finally{
    draco.dispose()
  }
  const shot=gltf.cameras[0]
  if(!(shot instanceof T.PerspectiveCamera))throw new Error('Finale camera missing from the scene')
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setClearColor(0x0c0d0c,0)
  renderer.outputColorSpace=T.SRGBColorSpace
  mount.append(renderer.domElement)
  gltf.scene.add(new T.HemisphereLight(0xffe1ac,0x53412b,.95))
  const key=new T.DirectionalLight(0xffd5a2,1.35)
  key.position.set(-4,8,5);gltf.scene.add(key)

  const mixer=new T.AnimationMixer(gltf.scene)
  const actions=gltf.animations.map(clip=>({
    duration:clip.duration,
    action:mixer.clipAction(clip).play()
  }))
  actions.forEach(({action})=>{action.paused=true})
  const timeline=Math.max(...actions.map(clip=>clip.duration))
  const textureLoader=new T.TextureLoader()
  for(const [name,image] of [
    ['screen_a_surface.002','pond'],
    ['screen_hero.002','canopy'],
    ['screen_stay_curious.001','pond'],
    ['screen_tune_in.001','leaves']
  ]){
    const screen=gltf.scene.getObjectByName(name)
    if(!(screen instanceof T.Mesh))continue
    textureLoader.load(assets+'loops/posters/'+image+'.webp',texture=>{
      texture.colorSpace=T.SRGBColorSpace
      texture.flipY=false
      screen.material=new T.MeshBasicMaterial({map:texture})
    })
  }

  const raster=document.createElement('canvas')
  raster.width=512;raster.height=384
  const ctx=raster.getContext('2d')!
  const map=new T.CanvasTexture(raster)
  map.flipY=false
  map.colorSpace=T.SRGBColorSpace
  const terminalMaterial=new T.MeshBasicMaterial({map})
  const screen=gltf.scene.getObjectByName('screen_lettra.002')
  const openingScreen=gltf.scene.getObjectByName('screen_a_surface.002')
  if(screen instanceof T.Mesh)screen.material=terminalMaterial
  function write(){
    ctx.fillStyle='#20332e';ctx.fillRect(0,0,512,384)
    ctx.fillStyle='#fff0cf';ctx.font='bold 28px Georgia'
    ctx.fillText('Give your agent a font',37,70)
    ctx.fillText('and an idea.',37,102)
    ctx.fillText('Lettra does the rest.',37,145)
    ctx.font='20px monospace'
    ctx.fillText('> '+(input.value||'▉'),37,222,435)
    ctx.fillStyle='#001d1b26'
    for(let y=0;y<384;y+=4)ctx.fillRect(0,y,512,1)
    map.needsUpdate=true
    if(input.value&&openingScreen instanceof T.Mesh)openingScreen.material=terminalMaterial
  }
  input.addEventListener('input',write)
  write()

  let width=0,height=0
  return {draw(progress:number,_time:number){
    if(width!==innerWidth||height!==innerHeight){
      width=innerWidth;height=innerHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2400000/(width*height))))
      renderer.setSize(width,height,false)
      shot.aspect=width/height
      shot.updateProjectionMatrix()
    }
    // Setting the local clip time keeps all exported tracks reversible.
    const sample=T.MathUtils.lerp(.16,.82,progress)*timeline
    for(const {action,duration} of actions)action.time=Math.min(duration-0.001,sample)
    mixer.update(0)
    renderer.render(gltf.scene,shot)
  }}
}
