import { useEffect, useRef } from 'react'

/** A soft light and ring that follow the mouse. The normal cursor stays visible. */
export function Cursor() {
  const glow = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let x = innerWidth / 2,
      y = innerHeight / 2,
      gx = x,
      gy = y,
      rx = x,
      ry = y,
      raf = 0,
      hot = false
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const t = e.target as HTMLElement | null
      hot = !!t?.closest('a,button,[role=tab],input,[tabindex="0"]')
    }
    const loop = () => {
      gx += (x - gx) * 0.08
      gy += (y - gy) * 0.08
      rx += (x - rx) * 0.25
      ry += (y - ry) * 0.25
      if (glow.current) glow.current.style.transform = `translate3d(${gx - 300}px,${gy - 300}px,0)`
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx - 18}px,${ry - 18}px,0) scale(${hot ? 1.6 : 1})`
        ring.current.style.opacity = hot ? '1' : '.5'
      }
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] hidden [@media(pointer:fine)]:block">
      <div ref={glow} className="absolute left-0 top-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,.07),transparent_60%)]" />
      <div ref={ring} className="absolute left-0 top-0 h-9 w-9 rounded-full border border-cyan/60 transition-[opacity] duration-200" style={{ transition: 'opacity .2s' }} />
    </div>
  )
}
