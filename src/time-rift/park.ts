import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const colors = {
  ink: 0x192659, purple: 0x563cda, blue: 0x4177ff, pale: 0xc9d8ff,
  white: 0xfff8ec, mint: 0x69f3df, lime: 0xe8ff67, orange: 0xff9b55,
  pink: 0xfa72ae, teal: 0x249dac,
}
const materialCache = new Map<number, T.MeshStandardMaterial>()
function finish(color: number) {
  if (!materialCache.has(color)) materialCache.set(color, new T.MeshStandardMaterial({ color, roughness: .56, metalness: .06 }))
  return materialCache.get(color)!
}
export function mesh(parent: T.Object3D, geometry: T.BufferGeometry, color: number, x: number, y: number, z: number) {
  const object = new T.Mesh(geometry, finish(color))
  object.position.set(x, y, z)
  object.castShadow = true
  object.receiveShadow = true
  parent.add(object)
  return object
}
export function box(parent: T.Object3D, w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0, radius = .09) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, w / 2, h / 2, d / 2)), color, x, y, z)
}
export function cylinder(parent: T.Object3D, r: number, h: number, color: number, x = 0, y = 0, z = 0, sides = 48) {
  return mesh(parent, new T.CylinderGeometry(r, r, h, sides), color, x, y, z)
}
export function sphere(parent: T.Object3D, r: number, color: number, x = 0, y = 0, z = 0) {
  return mesh(parent, new T.SphereGeometry(r, 20, 12), color, x, y, z)
}
export function ring(parent: T.Object3D, r: number, tube: number, color: number, x = 0, y = 0, z = 0) {
  return mesh(parent, new T.TorusGeometry(r, tube, 12, 64), color, x, y, z)
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const part = new T.Group()
  part.position.set(x, y, z)
  parent.add(part)
  return part
}
export function lamp(parent: T.Object3D, color: number, x: number, y: number, z: number, scale = 1) {
  const light = new T.Mesh(new T.SphereGeometry(.10*scale,16,8),new T.MeshBasicMaterial({color}))
  light.position.set(x,y,z)
  parent.add(light)
  return light
}
export function pipe(parent: T.Object3D, pts: number[][], color: number, r = .08) {
  const curve = new T.CatmullRomCurve3(pts.map(([x,y,z]) => new T.Vector3(x,y,z)))
  return mesh(parent, new T.TubeGeometry(curve, 24, r, 10, false), color, 0, 0, 0)
}

export function motorcycle(parent: T.Object3D, color: number, x: number, z: number, stationary = true) {
  const bike = group(parent, x, stationary ? .27 : 0, z)
  bike.rotation.y = -.42
  if (stationary) box(bike, 1.12, .22, 2.02, colors.ink, 0, .05)
  if (stationary) box(bike, 1.16, .07, 1.98, colors.mint, 0, .19)
  const body = group(bike, 0, stationary ? .22 : 0)
  for (const end of [-.65,.65]) {
    cylinder(body,.34,.24,colors.ink,0,.34,end).rotation.z = Math.PI / 2
    cylinder(body,.22,.28,colors.pale,0,.34,end).rotation.z = Math.PI / 2
    cylinder(body,.105,.30,color,0,.34,end).rotation.z = Math.PI / 2
  }
  box(body,.61,.39,1.30,color,0,.61,.02,.18).rotation.x = -.17
  box(body,.47,.12,.78,colors.ink,0,.84,-.35)
  const nose = box(body,.61,.49,.49,color,0,.85,.58,.16)
  nose.rotation.x = -.24
  box(body,.42,.105,.07,colors.white,0,.91,.83)
  box(body,.36,.20,.07,colors.pale,0,1.15,.52).rotation.x = -.25
  box(body,.78,.085,.08,colors.ink,0,1.13,.34)
  return body
}

export function gear(parent: T.Object3D, r: number, color: number, teeth: number) {
  ring(parent,r,.13,color)
  ring(parent,r-.20,.035,colors.white,0,0,.14)
  for (let i = 0; i < teeth; i++) {
    const a = i * Math.PI * 2 / teeth
    box(parent,.19,.28,.29,color,Math.sin(a)*r,Math.cos(a)*r).rotation.z = -a
  }
}
