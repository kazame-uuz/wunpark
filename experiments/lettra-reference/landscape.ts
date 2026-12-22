import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

const path='/lettra-reference/'
const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const saturate=(x:number)=>T.MathUtils.clamp(x,0,1)
const eased=(x:number)=>T.MathUtils.smoothstep(x,0,1)

// Each shot owns a position and an aim path with independent control handles.
const shots=[
  {eye:vec(1.9,2.65,14.3), aim:vec(1.1,4.1,0), fov:48},
  {eye:vec(1.4,6.5,-2.8), aim:vec(2.8,7.85,-11.9), fov:47},
  {eye:vec(4.5,14,-21.1), aim:vec(4.5,0,-24.3), fov:48},
  {eye:vec(12.1,10.2,-31.4), aim:vec(12.1,-1.41,-34.2), fov:49},
]
const eyeHandles=[
  [vec(.75,2.9,10.5),vec(1.1,6.1,4.1)],
  [vec(1.5,9.8,-6.5),vec(6.2,16.7,-17.7)],
  [vec(4.8,15.2,-25.8),vec(9,13.8,-28.5)]
]
const aimHandles=[
  [vec(.8,4.9,-3.2),vec(2.3,7.4,-8.1)],
  [vec(2.8,7.85,-13.8),vec(5.2,2.1,-18.5)],
  [vec(5.2,0,-27.3),vec(8.8,0,-31.8)]
]
const paths=shots.slice(0,-1).map((a,i)=>({
  eye:new T.CubicBezierCurve3(a.eye,...eyeHandles[i] as [T.Vector3,T.Vector3],shots[i+1].eye),
  aim:new T.CubicBezierCurve3(a.aim,...aimHandles[i] as [T.Vector3,T.Vector3],shots[i+1].aim)
}))

export async function createLandscape(pondVideo:HTMLVideoElement){
  const mount=document.querySelector<HTMLElement>('#landscape')!
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(48,1,.18,160)
  const textureLoader=new T.TextureLoader()
  const draco=new DRACOLoader().setDecoderPath(path+'draco/')
  const loader=new GLTFLoader().setDRACOLoader(draco)
  const texture=(url:string)=>textureLoader.loadAsync(path+url).then(t=>{t.colorSpace=T.SRGBColorSpace;return t})
  let source,rocks,atlas,leafMap,litter,pondPoster
  try{
    [source,rocks,atlas,leafMap,litter,pondPoster]=await Promise.all([
      loader.loadAsync(path+'models/hero-tree.glb'),loader.loadAsync(path+'models/hero-rocks.glb'),
      texture('textures/hero/leaf-clumps.webp'),texture('textures/hero/falling-leaf.webp'),
      texture('textures/hero/litter-atlas.webp'),texture('loops/posters/pond.webp')
    ])
  }catch(error){
    renderer.dispose()
    throw error
  }finally{draco.dispose()}

  const random=(i:number)=>((Math.sin(i*127.1)*43758.5453)%1+1)%1
  function place<M extends T.Mesh>(mesh:M,x:number,y:number,z:number){
    mesh.position.set(x,y,z)
    scene.add(mesh)
    return mesh
  }
  const tree=source.scene
  tree.position.set(-4.25,.08,-.4)
  tree.scale.setScalar(.94)
  scene.add(tree,new T.HemisphereLight(0xffdfab,0xa76339,2.2))
  const sun=new T.DirectionalLight(0xffcb90,2.9)
  sun.position.set(-5,10,4)
  scene.add(sun)

  const cloud=tree.getObjectByName('canopy')
  if(cloud instanceof T.Points){
    cloud.visible=false
    const points=cloud.geometry.getAttribute('position')
    const plane=new T.PlaneGeometry(1,1)
    const geometry=new T.InstancedBufferGeometry()
    geometry.setIndex(plane.index)
    geometry.setAttribute('position',plane.getAttribute('position'))
    geometry.setAttribute('uv',plane.getAttribute('uv'))
    const translations=[],tiles=[],sizes=[]
    for(let i=0;i<points.count;i+=2){
      const y=points.getY(i)
      translations.push(points.getX(i),y,points.getZ(i))
      const row=Math.min(6,Math.max(0,Math.floor(y*.72+random(i)*2.1)-1))
      tiles.push(Math.floor(random(i+6)*8),6-row)
      sizes.push(.48+random(i+41)*.71)
    }
    geometry.setAttribute('offsets',new T.InstancedBufferAttribute(new Float32Array(translations),3))
    geometry.setAttribute('tiles',new T.InstancedBufferAttribute(new Float32Array(tiles),2))
    geometry.setAttribute('sizes',new T.InstancedBufferAttribute(new Float32Array(sizes),1))
    geometry.instanceCount=sizes.length
    const material=new T.ShaderMaterial({
      uniforms:{atlas:{value:atlas},clock:{value:0}},
      vertexShader:`
        attribute vec3 offsets;
        attribute vec2 tiles;
        attribute float sizes;
        uniform float clock;
        varying vec2 atlasUv;
        void main(){
          vec4 center=modelViewMatrix*vec4(offsets,1.);
          float spin=.35*sin(offsets.z*5.+offsets.y+clock*.99);
          mat2 rotate=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
          center.xy+=rotate*position.xy*sizes;
          center.x+=sin(clock*1.2+offsets.y*.6)*.092;
          atlasUv=(tiles+uv*.97+.015)/vec2(8.,7.);
          gl_Position=projectionMatrix*center;
        }`,
      fragmentShader:`
        uniform sampler2D atlas;
        varying vec2 atlasUv;
        void main(){
          vec4 leaf=texture2D(atlas,atlasUv);
          if(leaf.a < .65)discard;
          gl_FragColor=leaf;
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    })
    const foliage=new T.Mesh(geometry,material)
    foliage.frustumCulled=false
    tree.add(foliage)
  }

  const hill=place(new T.Mesh(new T.SphereGeometry(1,64,24),new T.MeshStandardMaterial({color:0xb34b18,roughness:.95})), -4.1,-2.03,2.1)
  hill.scale.set(19,2.2,17.5)
  const tile=litter.clone()
  tile.offset.set(.01,.01);tile.repeat.set(.24,.24);tile.needsUpdate=true
  const litterMat=new T.MeshBasicMaterial({map:tile,transparent:true,alphaTest:.35,side:T.DoubleSide})
  const dummy=new T.Object3D()
  const patches=new T.InstancedMesh(new T.PlaneGeometry(1,1),litterMat,850)
  for(let i=0;i<patches.count;i++){
    const x=random(i+10)*27-17,z=random(i+4400)*21-9
    const y=2.2*Math.sqrt(Math.max(0,1-((x+4.1)/19)**2-((z-2.1)/17.5)**2))-2.03
    dummy.position.set(x,y+.028+(i%6)*.005,z)
    dummy.rotation.set(-Math.PI/2,0,random(i+130)*6.28)
    dummy.scale.setScalar(.26+random(i+310)*.61)
    dummy.updateMatrix()
    patches.setMatrixAt(i,dummy.matrix)
  }
  scene.add(patches)
  const round=rocks.scene.getObjectByName('rock_round')
  if(round) for(let i=0;i<18;i++){
    const rock=round.clone()
    const x=random(i+140)*24-16,z=random(i+317)*13-2
    const y=2.2*Math.sqrt(Math.max(0,1-((x+4.1)/19)**2-((z-2.1)/17.5)**2))-2.03
    rock.position.set(x,y,z)
    rock.rotation.y=random(i+82)*6.28
    rock.scale.setScalar(.24+random(i+15)*.45)
    scene.add(rock)
  }
  const driftingMaterial=new T.MeshBasicMaterial({map:leafMap,side:T.DoubleSide,transparent:true,alphaTest:.4})
  const driftingGeo=new T.PlaneGeometry(1,1)
  const drifting=Array.from({length:52},(_,i)=>{
    const leaf=place(new T.Mesh(driftingGeo,driftingMaterial),0,0,0)
    leaf.scale.setScalar(.17+random(i+44)*.62)
    return leaf
  })
  const featureMap=await texture('textures/hero/message-leaf-stem.webp')
  const bigLeaf=place(new T.Mesh(new T.PlaneGeometry(4.65,6.3),new T.MeshBasicMaterial({
    map:featureMap,side:T.DoubleSide,alphaTest:.25
  })),2.8,7.85,-11.9)
  const poolTexture=new T.VideoTexture(pondVideo)
  poolTexture.colorSpace=T.SRGBColorSpace
  const poolMaterial=new T.MeshBasicMaterial({map:pondPoster})
  const pond=place(new T.Mesh(new T.PlaneGeometry(38,32),poolMaterial),6,-1.45,-27)
  pond.rotation.x=-Math.PI/2

  const bank=new T.Group()
  scene.add(bank)
  const shoreline=(z:number)=>9.8+Math.sin((z+34)*.31)*1.18+Math.sin(z*.87)*.37
  const bankShape=new T.Shape()
  for(let i=0;i<=60;i++){
    const z=-18-i*.5
    if(i===0)bankShape.moveTo(shoreline(z),-z)
    else bankShape.lineTo(shoreline(z),-z)
  }
  bankShape.lineTo(29,48)
  bankShape.lineTo(29,18)
  bankShape.closePath()
  const sand=new T.Mesh(new T.ShapeGeometry(bankShape),new T.ShaderMaterial({
    vertexShader:`
      varying vec2 surface;
      void main(){surface=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 surface;
      float hash(vec2 p){return fract(sin(dot(p,vec2(129.1,317.7)))*43758.5453);}
      void main(){
        float edge=9.8+sin((34.-surface.y)*.31)*1.18+sin(-surface.y*.87)*.37;
        float shore=surface.x-edge;
        float grain=hash(floor(surface*98.));
        float mottling=.5+.25*sin(surface.x*2.7+sin(surface.y*.9)*1.4)+.2*sin(surface.y*4.9+surface.x);
        vec3 color=mix(vec3(.23,.084,.028),vec3(.65,.258,.061),mottling*.73+grain*.27);
        color=mix(vec3(.70,.62,.31),color,smoothstep(.03,1.05,shore));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `
  }))
  sand.position.y=-1.39
  sand.rotation.x=-Math.PI/2
  bank.add(sand)
  const bankLeaves=new T.InstancedMesh(driftingGeo,driftingMaterial,145)
  for(let i=0;i<bankLeaves.count;i++){
    const z=-18-random(i+810)*29.5
    const x=shoreline(z)+.25+random(i+1180)*12
    dummy.position.set(x,-1.365,z)
    dummy.rotation.set(-Math.PI/2,0,random(i+620)*Math.PI*2)
    dummy.scale.setScalar(.20+random(i+322)*.67)
    dummy.updateMatrix()
    bankLeaves.setMatrixAt(i,dummy.matrix)
    if(round&&i<24){
      const rock=round.clone()
      rock.position.set(x,-1.41,z)
      rock.rotation.y=random(i+877)*Math.PI*2
      rock.scale.setScalar(.18+random(i+771)*.38)
      bank.add(rock)
    }
  }
  bank.add(bankLeaves)
  mount.append(renderer.domElement)
  renderer.setClearColor(0,0)
  mount.dataset.ready='true'

  let width=0,height=0
  const target=new T.Vector3()
  const paperPoint=vec(12.1,-1.34,-34.2)
  const projectedCenter=new T.Vector3()
  const projectedEdge=new T.Vector3()
  const cameraSpace=new T.Vector3()
  return {draw(journey:number,time:number,pointer:{x:number,y:number},still:boolean){
    if(width!==innerWidth||height!==innerHeight){
      width=innerWidth;height=innerHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1850000/(width*height))))
      renderer.setSize(width,height,false)
      camera.aspect=width/height
    }
    const stage=Math.min(2,Math.floor(journey))
    const u=eased(saturate(journey-stage))
    paths[stage].eye.getPoint(u,camera.position)
    paths[stage].aim.getPoint(u,target)
    camera.position.x+=(still?0:pointer.x*.16)
    camera.position.y+=(still?0:pointer.y*.09)
    camera.fov=T.MathUtils.lerp(shots[stage].fov,shots[stage+1].fov,u)+(camera.aspect<1?.8:0)
    camera.updateProjectionMatrix()
    camera.lookAt(target)
    camera.rotateZ(T.MathUtils.lerp(.12,0,eased(saturate(journey))))
    bigLeaf.rotation.set(.15+Math.sin(time*.9)*.10,.18+Math.sin(time*.57)*.19,.55)
    for(const [i,leaf] of drifting.entries()){
      leaf.position.set(
        random(i+60)*21-10+Math.sin(time*.9+i)*.38,
        3+random(i+101)*10-(time*(.33+random(i+10))%4),
        5-random(i+501)*27
      )
      leaf.rotation.set(time*1.4+i,time*.86+i*.51,time*.68+i*.3)
    }
    tree.traverse(node=>{
      if(node instanceof T.Mesh&&node.material instanceof T.ShaderMaterial&&node.material.uniforms.clock)node.material.uniforms.clock.value=time
    })
    const map=!still&&pondVideo.readyState>=2?poolTexture:pondPoster
    if(poolMaterial.map!==map){poolMaterial.map=map;poolMaterial.needsUpdate=true}
    pond.visible=bank.visible=journey>1.17
    renderer.render(scene,camera)

    cameraSpace.copy(paperPoint).applyMatrix4(camera.matrixWorldInverse)
    projectedCenter.copy(paperPoint).project(camera)
    projectedEdge.copy(paperPoint)
    // The portrait composition fits a narrower sheet into the same camera path.
    projectedEdge.x+=camera.aspect<1?1.55:2.35
    projectedEdge.project(camera)
    const paperWidth=Math.abs(projectedEdge.x-projectedCenter.x)*width
    return {
      visible:journey>1.17&&cameraSpace.z<-.18&&Math.abs(projectedCenter.x)<1.55&&Math.abs(projectedCenter.y)<1.55,
      x:(projectedCenter.x*.5+.5)*width,
      y:(.5-projectedCenter.y*.5)*height,
      width:paperWidth
    }
  }}
}
