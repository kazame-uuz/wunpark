import * as T from 'three'
import {Exhibit, type Finish,type XYZ,brass,coal,cream,navy,steel,silver,rubber,orange,PI,tau} from './studio'

// A rounded cutaway of the floor, with the strip lighting and bumper rails of the park.
export function platform(e:Exhibit,trim:number,floor:number){
 function layer(w:number,d:number,y:number,h:number,r:number,c:Finish){
  const geom=e.studio.shape(['plinth',w,d,h,r].join(),()=>{
   const s=new T.Shape(),a=w/2,b=d/2
   s.moveTo(-a+r,-b)
   s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-PI/2,0,false)
   s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,PI/2,false)
   s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,PI/2,PI,false)
   s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,PI,PI*1.5,false)
   const bevel=Math.min(.075,h*.25)
   return new T.ExtrudeGeometry(s,{depth:h-2*bevel,bevelEnabled:true,bevelSegments:3,bevelThickness:bevel,bevelSize:bevel,curveSegments:8}).rotateX(-PI/2).translate(0,bevel,0)
  })
  e.mesh(geom,c,0,y,0)
 }
 layer(15.5,10.6,-1.08,.32,1.25,rubber)
 layer(15.8,10.95,-.78,.16,1.3,e.glow(trim))
 layer(16,11,-.62,.49,1.3,navy)
 layer(15.85,10.85,-.135,.15,1.25,e.studio.material('floor'+floor,()=>new T.MeshStandardMaterial({color:floor,roughness:.73})))
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   e.box(j<3?trim:steel,side*(6.28-j*.25),-.38,5.59,.125,.28,.04).rotation.z=-.44
  }
  for(let j=-3;j<=3;j++)e.disc(silver,side*8.085,-.39,j,.07,.04,false,8).rotation.z=PI/2
 }
 e.sign('WUNPARK',0,-.37,5.585,2.08,.41,cream)
}

export function gear(e:Exhibit,x:number,y:number,z:number,r:number,metal:number,teeth=16){
 return e.group(x,y,z,()=>{
  e.ring(metal,0,0,0,r*.81,r*.11)
  e.ring(brass,0,0,r*.09,r*.8,r*.024)
  for(let i=0;i<teeth;i++){
   const a=tau*i/teeth
   e.box(metal,r*.92*Math.cos(a),r*.92*Math.sin(a),0,r*.19,r*2.65/teeth,.17*r,.024*r).rotation.z=a
  }
  for(let i=0;i<3;i++)e.box(metal,0,0,0,r*.1,r*1.6,r*.11).rotation.z=PI*i/3
  e.disc(metal,0,0,0,r*.245,r*.24,true)
  e.disc(coal,0,0,r*.14,r*.168,r*.08,true)
  e.disc(brass,0,0,r*.18,r*.09,r*.09,true,6)
 })
}

export function rail(e:Exhibit,x:number,y:number,z:number,width:number,h=1,accent:Finish=orange){
 const steps=Math.ceil(width/.34)
 e.box(navy,x,y+.08,z,width,.16,.11)
 for(let j=0;j<=steps;j++){
  const thick=j%4===0||j===steps
  e.bar(thick?navy:steel,[x-width/2+j*width/steps,y,z],[x-width/2+j*width/steps,y+h,z],thick?.055:.022)
 }
 e.bar(accent,[x-width/2,y+h,z],[x+width/2,y+h,z],.073)
}

export function lamps(e:Exhibit,x:number,y:number,z:number,width:number,color:number,count:number){
 for(let j=0;j<count;j++){
  const u=x+width*((j+.5)/count-.5)
  e.disc(brass,u,y,z,.105,.1,true,12)
  e.disc(e.glow(color),u,y,z+.06,.074,.04,true,12)
  e.halo(color,u,y,z+.1,.83,.48)
 }
}

export function truss(e:Exhibit,x:number,y:number,z:number,w:number,h=.45){
 for(const d of [-1,1])e.bar(steel,[x-w/2,y+d*h*.5,z],[x+w/2,y+d*h*.5,z],.055)
 const n=Math.ceil(w/h)
 for(let j=0;j<n;j++){
  const offset=(j%2===0?1:-1)*h*.5
  e.bar(steel,[x-w/2+j*w/n,y-offset,z],[x-w/2+(j+1)*w/n,y+offset,z],.036)
 }
}

export function post(e:Exhibit,x:number,z:number,h:number,color:number,diameter=.45){
 const r=diameter*.5
 e.disc(color,x,h/2,z,r,h)
 for(const y of [.14,h-.14]){
  e.disc(navy,x,y,z,1.36*r,.28)
  e.disc(brass,x,y,z,1.4*r,.065)
 }
 e.shadow(x,z,diameter*3,diameter*3,.025)
}
export function strips(e:Exhibit,points:XYZ[],width:number,color:number){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const g=e.unique(()=>{
  const g=new T.BufferGeometry(),v:number[]=[],idx:number[]=[]
  for(let i=0;i<=48;i++){
   const p=path.getPoint(i/48)
   v.push(p.x-width/2,p.y,p.z,p.x+width/2,p.y,p.z)
   const j=i*2
   if(i)idx.push(j-2,j,j-1,j-1,j,j+1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals()
  return g
 })
 const m=e.studio.material('ribbon'+color,()=>new T.MeshStandardMaterial({color,roughness:.27,side:T.DoubleSide}))
 e.mesh(g,m,0,0,0)
}
