import {brushIntro} from './intro'
import {slideshow} from './slideshow'
import {makeView} from './tour/view'

const intro = document.querySelector<HTMLDialogElement>('#start')!
const carousel = document.querySelector<HTMLElement>('#tour')!

function startCarousel() {
  const view = makeView(carousel.querySelector('.tour-art')!, () => {
    carousel.classList.add('ready')
  })
  slideshow(carousel, view)
}

if (intro.open) {
  intro.addEventListener('close', startCarousel, {once: true})
  try {
    brushIntro(intro)
  } catch {
    intro.close()
  }
} else {
  startCarousel()
}
