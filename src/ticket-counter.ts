import {
  AmbientLight, BoxGeometry, DirectionalLight, Group, Mesh, MeshStandardMaterial,
  OrthographicCamera, Scene, SphereGeometry, WebGLRenderer,
} from 'three'

const counter = document.querySelector<HTMLElement>('.ticket-counter')!
const motion = matchMedia('(prefers-reduced-motion: reduce)')

if (!motion.matches) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    if (!motion.matches) animateCounter()
  })
  observer.observe(counter)
}

function animateCounter() {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-3.3, 3.3, 3.3, -3.3, .1, 50)
  camera.position.set(5, 4.6, 12)
  camera.lookAt(0, 1.95, 0)
  const light = new DirectionalLight('#fff1dc', 3)
  light.position.set(-4, 8, 5)
  scene.add(light, new AmbientLight('#efeaff', 1.55))

  const ink = new MeshStandardMaterial({color: '#232624'})
  const orange = new MeshStandardMaterial({color: '#fb5426'})
  const lemon = new MeshStandardMaterial({color: '#ffdb41'})
  const cream = new MeshStandardMaterial({color: '#fff0c9'})
  const skin = new MeshStandardMaterial({color: '#c96d46'})
  const blue = new MeshStandardMaterial({color: '#51c7cc'})
  const rubber = new MeshStandardMaterial({color: '#77644a'})
  const cube = new BoxGeometry(1, 1, 1)
  const ball = new SphereGeometry(1, 24, 16)

  function piece(parent: Group | Scene, material: MeshStandardMaterial, shape: BoxGeometry | SphereGeometry,
    size: [number, number, number], position: [number, number, number]) {
    const mesh = new Mesh(shape, material)
    mesh.scale.set(...size)
    mesh.position.set(...position)
    parent.add(mesh)
    return mesh
  }

  // A ticket clerk, counter and register rendered from the same camera.
  piece(scene, rubber, ball, [2.4, .08, 1.34], [0, .02, 0])
  piece(scene, ink, cube, [3.4, .2, 1.86], [0, .15, .25])
  piece(scene, orange, cube, [3.28, 1.27, 1.59], [0, .89, .25])
  piece(scene, cream, cube, [3.54, .16, 1.82], [0, 1.58, .25])
  piece(scene, ink, cube, [2.48, .67, .04], [0, .93, 1.07])
  for (const x of [-.82, -.26, .3, .86]) {
    const stripe = piece(scene, lemon, cube, [.19, .48, .03], [x, .94, 1.1])
    stripe.rotation.z = -.32
  }

  const cashier = new Group()
  scene.add(cashier)
  cashier.position.set(-.48, 1.54, -.48)
  piece(cashier, orange, ball, [.74, .79, .5], [0, .43, 0])
  piece(cashier, lemon, cube, [.85, .57, .1], [0, .39, .46])
  piece(cashier, cream, cube, [.19, .1, .03], [.24, .58, .52])
  const head = new Group()
  head.position.y = 1.39
  cashier.add(head)
  piece(head, skin, ball, [.59, .59, .5], [0, 0, 0])
  piece(head, skin, ball, [.12, .18, .13], [-.57, -.02, 0])
  piece(head, skin, ball, [.12, .18, .13], [.57, -.02, 0])
  piece(head, ink, ball, [.6, .38, .53], [0, .28, -.05])
  piece(head, lemon, ball, [.65, .24, .54], [0, .48, 0])
  piece(head, lemon, ball, [.57, .07, .33], [0, .36, .39])
  const eyes = [-.2, .2].map(x => piece(head, ink, ball, [.047, .077, .034], [x, .045, .473]))
  piece(head, cream, ball, [.12, .049, .025], [0, -.19, .48])

  const arm = new Group()
  cashier.add(arm)
  arm.position.set(-.59, .67, .16)
  piece(arm, orange, ball, [.15, .24, .15], [0, -.12, 0])
  piece(arm, skin, ball, [.12, .25, .12], [0, -.42, 0])
  const pass = piece(arm, cream, cube, [.36, .23, .04], [-.055, -.61, .08])
  pass.rotation.z = -.24
  piece(arm, orange, cube, [.18, .035, .015], [-.065, -.6, .104]).rotation.z = -.24

  piece(scene, ink, cube, [1.0, .31, .81], [.93, 1.81, .43])
  piece(scene, ink, cube, [.76, .48, .33], [.93, 2.14, .19])
  piece(scene, blue, cube, [.6, .31, .025], [.93, 2.16, .37])
  const receipt = piece(scene, cream, cube, [.36, .033, .38], [.93, 1.96, .66])

  let visible = true
  const duration = 4.8
  const start = performance.now()

  function draw(time: number) {
    const seconds = Math.min(duration, (time - start) / 1000)
    const reach = Math.sin(Math.PI * Math.min(1, Math.max(0, (seconds - .6) / 2.5))) ** 2
    arm.rotation.x = -1.95 * reach - .2
    arm.rotation.z = -.22 - .88 * reach
    head.rotation.z = .1 * reach
    head.rotation.y = Math.sin(seconds * 1.25) * .12
    for (const eye of eyes) eye.scale.y = seconds > 3.9 && seconds < 4.07 ? .01 : .077
    receipt.position.z = .65 + .16 * reach
    renderer.render(scene, camera)
    if (seconds === duration) renderer.setAnimationLoop(null)
  }

  function updateLoop() {
    const playing = visible && !document.hidden && !motion.matches && performance.now() - start < duration * 1000
    renderer.setAnimationLoop(playing ? draw : null)
  }

  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.setSize(counter.clientWidth, counter.clientHeight, false)
    draw(performance.now())
  }

  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    updateLoop()
  })
  const size = new ResizeObserver(resize)

  function dispose() {
    viewport.disconnect()
    size.disconnect()
    document.removeEventListener('visibilitychange', updateLoop)
    motion.removeEventListener('change', updateLoop)
    renderer.setAnimationLoop(null)
    renderer.dispose()
    cube.dispose()
    ball.dispose()
    for (const material of [ink, orange, lemon, cream, skin, blue, rubber]) material.dispose()
    canvas.remove()
  }

  resize()
  counter.append(canvas)
  viewport.observe(counter)
  size.observe(counter)
  document.addEventListener('visibilitychange', updateLoop)
  motion.addEventListener('change', updateLoop)
  canvas.addEventListener('webglcontextlost', dispose, { once: true })
}
