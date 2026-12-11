import { useEffect, useRef, useState } from 'react'

let glCache: boolean | null = null

/** True when the browser can create a WebGL context. */
export function hasWebGL(): boolean {
  if (glCache !== null) return glCache
  try {
    if (new URLSearchParams(location.search).has('nogl')) return (glCache = false)
    const c = document.createElement('canvas')
    glCache = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    glCache = false
  }
  return glCache
}

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Phones and small tablets get lighter 3D. */
export const isLowPower = () => {
  if (typeof window === 'undefined') return false
  const coarse = matchMedia('(pointer: coarse)').matches
  const small = window.innerWidth < 820
  const cores = navigator.hardwareConcurrency || 4
  return coarse || small || cores <= 4
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/** Tracks whether an element is on (or near) screen. */
export function useInView<T extends Element>(rootMargin = '200px') {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting)
        if (e.isIntersecting) setSeen(true)
      },
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin])
  return { ref, inView, seen }
}
