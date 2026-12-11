import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Smooth scrolling wired into GSAP ScrollTrigger. Skipped for reduced motion. */
export function startSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({ duration: 1.15, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToId(id: string) {
  const el = id === 'top' ? document.body : document.getElementById(id)
  if (!el) return
  // Land with the section heading about 110px below the top, not the section's padding.
  const pad = id === 'top' ? 0 : parseFloat(getComputedStyle(el).paddingTop) || 0
  const offset = Math.round(pad - 110)
  if (lenis) lenis.scrollTo(id === 'top' ? 0 : (el as HTMLElement), { offset })
  else if (id === 'top') window.scrollTo({ top: 0 })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset })
  if (id !== 'top') history.replaceState(null, '', `#${id}`)
  // move keyboard focus for accessibility
  const focusable = id === 'top' ? document.getElementById('top') : el
  if (focusable) {
    focusable.setAttribute('tabindex', '-1')
    focusable.focus({ preventScroll: true })
  }
}

export { gsap, ScrollTrigger }
