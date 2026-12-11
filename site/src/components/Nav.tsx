import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import { scrollToId } from '../lib/scroll'

export const NAV = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'contact', label: 'Contact' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    NAV.forEach((n) => {
      const el = document.getElementById(n.id)
      if (el) io.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', on)
      io.disconnect()
    }
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    scrollToId(id)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Main"
        className={`transition-all duration-500 ${scrolled ? 'border-b border-line bg-[#04060c]/70 backdrop-blur-xl' : 'border-b border-transparent'}`}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <a href="#top" onClick={go('top')} className="group flex items-center gap-3" aria-label="Allada Vaishno, back to top">
            <span className="relative grid h-10 w-10 place-items-center rounded-xl border border-cyan/40 bg-cyan/10 font-display text-sm font-bold text-cyan transition group-hover:shadow-[0_0_24px_rgba(34,211,238,.5)]">
              {profile.initials}
            </span>
            <span className="hidden font-display text-[15px] font-semibold tracking-tight sm:block">{profile.name}</span>
          </a>
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={go(n.id)}
                  aria-current={active === n.id ? 'true' : undefined}
                  className={`relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors ${active === n.id ? 'text-fg' : 'text-dim hover:text-fg'}`}
                >
                  {active === n.id && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full border border-cyan/30 bg-cyan/10" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                  )}
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a href="#contact" onClick={go('contact')} className="btn btn-pri hidden !h-10 !px-5 !text-[13.5px] sm:inline-flex">
              Let's Connect
            </a>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line text-fg lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <motion.div className="h-px origin-left bg-gradient-to-r from-cyan via-blue to-violet" style={{ scaleX: progress }} />
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 top-[73px] z-40 bg-[#04060c]/95 backdrop-blur-xl lg:hidden"
          >
            <ul className="container-x flex flex-col gap-1 pt-8">
              {NAV.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <a href={`#${n.id}`} onClick={go(n.id)} className="flex items-center justify-between border-b border-line py-4 font-display text-2xl font-semibold">
                    {n.label}
                    <span className="font-mono text-xs text-mute">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
