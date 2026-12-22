import type {makeView} from './tour/view'

const zones = [
  {
    title: ['Time', 'Rift'],
    summary: 'Pick a VR bike or slip into a racing simulator beneath the spinning gears.',
    photo: 17
  },
  {
    title: ['Interstellar', 'Adventure'],
    summary: 'Race down the slide matrix or ride a bike around a full 360° loop.',
    photo: 22
  },
  {
    title: ['Detective', 'Base'],
    summary: 'Follow the clues across the tower, the swinging steps and the high ropes.',
    photo: 18
  },
  {
    title: ['Noah’s', 'Ark'],
    summary: 'Meet back at the lounge for bowling, karaoke and a round of drinks.',
    photo: 2
  }
]
const stay = 5000
const transition = 820

export function slideshow(carousel: HTMLElement, view: ReturnType<typeof makeView>) {
  const get = <T extends HTMLElement>(selector: string) => carousel.querySelector<T>(selector)!
  const stage = get('.tour-stop')
  const description = get('.tour-description')
  const wipe = get('.tour-wipe')
  const pause = get<HTMLButtonElement>('.tour-autoplay')
  const gallery = document.querySelector<HTMLDialogElement>('dialog[aria-label="Gallery"]')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const track = get('.tour-track')
  const buttons = zones.map(({title}, i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-label', 'Show ' + title.join(' '))
    button.onclick = () => move(i - index)
    track.append(button)
    return button
  })

  let index = 0
  let elapsed = 0
  let paused = reduced.matches
  let pointing = false
  let focusing = false
  let visible = false
  let frame = 0
  let last: number | undefined
  let switching: {target: number, direction: number, time: number, waiting: number} | undefined

  function show(target: number) {
    index = target
    elapsed = 0
    const {title, summary, photo} = zones[index]
    carousel.dataset.zone = String(index)
    get('.tour-count').textContent = '0' + (index + 1) + ' / 04'
    get('h1 span').textContent = title[0]
    get('h1 span:last-child').textContent = title[1]
    get('p').textContent = summary
    get<HTMLAnchorElement>('.tour-actions a').href = '/worlds.html#zone-' + (index + 1)
    get('.view').dataset.photo = String(photo)
    buttons.forEach((button, i) => {
      button.setAttribute('aria-current', String(i === index))
      button.style.setProperty('--fill', i < index ? '1' : '0')
    })
    if (switching && !reduced.matches) {
      description.animate(
        [{opacity: 0, transform: 'translateY(20px)'}, {opacity: 1, transform: 'none'}],
        {duration: 460, easing: 'cubic-bezier(.18,.8,.2,1)'}
      )
    }
  }

  function schedule() {
    if (frame || !visible || document.hidden || gallery.open) return
    if (switching || (!paused && !pointing && !focusing)) frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    frame = 0
    last = undefined
    schedule()
  }

  function setPaused(value: boolean) {
    paused = value
    pause.title = paused ? 'Play tour' : 'Pause tour'
    pause.setAttribute('aria-label', pause.title)
    get('.tour-autoplay path').setAttribute('d', paused ? 'M6 3v18l15-9Z' : 'M5 3h5v18H5zM14 3h5v18h-5z')
    description.setAttribute('aria-live', paused ? 'polite' : 'off')
    sync()
  }

  function move(delta: number) {
    if (switching || !delta) return
    const target = (index + delta + zones.length) % zones.length
    if (reduced.matches) {
      show(target)
      view.draw(index, 0, 0)
    } else {
      switching = {target, direction: Math.sign(delta), time: 0, waiting: 0}
      wipe.classList.toggle('reverse', delta < 0)
    }
    last = performance.now()
    schedule()
  }

  function tick(now: number) {
    frame = 0
    const dt = last === undefined ? 0 : Math.max(0, now - last)
    last = now

    if (switching) {
      const step = switching
      // Keep the stripe over the cut until the incoming model has painted.
      if (index === step.target && !view.showing(index) && step.waiting < 1100) {
        step.waiting += dt
        schedule()
        return
      }
      // Render the covered midpoint once, even if a slow GPU skips over it.
      const limit = index === step.target ? transition : transition / 2
      step.time = Math.min(limit, step.time + dt)
      const p = Math.min(1, step.time / transition)
      const covered = p >= .5
      const progress = 2 * (covered ? 1 - p : p)
      const direction = (covered ? 1 : -1) * step.direction
      const shift = -direction * 102 * (1 - progress) ** 1.45
      wipe.style.transform = 'translate3d(' + shift + '%,0,0) skewX(-12deg)'
      if (covered && index !== step.target) show(step.target)
      view.draw(index, elapsed / 1000, direction * Math.sin(progress * Math.PI / 2) ** 1.35)
      if (p === 1) switching = undefined
    } else if (!paused && view.showing(index)) {
      elapsed = Math.min(stay, elapsed + dt)
      buttons[index].style.setProperty('--fill', String(elapsed / stay))
      view.draw(index, elapsed / 1000, 0)
      if (elapsed === stay) move(1)
    }
    schedule()
  }

  get('.tour-next').onclick = () => move(1)
  get('.tour-back').onclick = () => move(-1)
  pause.onclick = () => setPaused(!paused)
  // Keep the destination stable while someone selects a zone link.
  for (const action of carousel.querySelectorAll<HTMLElement>('.tour-actions a,.tour-actions button')) {
    action.addEventListener('mouseenter', () => { pointing = true; sync() })
    action.addEventListener('mouseleave', () => { pointing = false; sync() })
    action.addEventListener('focus', () => { focusing = action.matches(':focus-visible'); sync() })
    action.addEventListener('blur', () => { focusing = false; sync() })
  }
  stage.addEventListener('click', event => {
    if (!(event.target as Element).closest('button,a') && !window.getSelection()?.toString()) move(1)
  })
  let touchStart: Touch | undefined
  stage.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined
  }, {passive: true})
  stage.addEventListener('touchend', event => {
    if (!touchStart) return
    const dx = event.changedTouches[0].clientX - touchStart.clientX
    const dy = event.changedTouches[0].clientY - touchStart.clientY
    touchStart = undefined
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1)
  }, {passive: true})
  document.addEventListener('keydown', event => {
    if (!visible || gallery.open || event.altKey || event.metaKey || event.ctrlKey) return
    if (event.target !== document.body && !carousel.contains(event.target as Node)) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      move(event.key === 'ArrowRight' ? 1 : -1)
    }
  })

  reduced.addEventListener('change', () => {
    if (switching) {
      show(switching.target)
      switching = undefined
      wipe.style.transform = ''
      view.draw(index, 0, 0)
    }
    setPaused(reduced.matches)
  })

  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  viewport.observe(carousel)
  const modal = new MutationObserver(sync)
  modal.observe(gallery, {attributeFilter: ['open']})
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('pagehide', event => {
    if (event.persisted) return
    cancelAnimationFrame(frame)
    viewport.disconnect()
    modal.disconnect()
    view.dispose()
  })
  show(0)
  setPaused(paused)
}

