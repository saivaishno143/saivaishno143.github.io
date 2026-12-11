import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { profile } from '../data/profile'
import { scrollToId } from '../lib/scroll'
import { SceneFrame, lazyScene } from './SceneFrame'
import { CountUp } from './ui'
import { HexFallback } from './Fallbacks'

const HeroScene = lazyScene(() => import('../scenes/HeroScene'))

const ease = [0.2, 0.8, 0.2, 1] as const

export function Hero() {
  const reduce = useReducedMotion()
  const words = profile.heading.split(' ')
  const up = (d: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease, delay: d },
  })
  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-28 outline-none" aria-labelledby="hero-title">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_70%_40%,rgba(34,211,238,.10),transparent_60%),radial-gradient(ellipse_50%_50%_at_20%_80%,rgba(168,85,247,.10),transparent_60%)]" />
      <SceneFrame
        scene={HeroScene}
        className="absolute inset-0 opacity-40 lg:opacity-100"
        label="Animated 3D cloud infrastructure: Kubernetes clusters with Docker containers and server nodes connected by glowing network lines"
        fallback={<HexFallback />}
      />
      {/* readability veil over the 3D scene */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(4,6,12,.92)_0%,rgba(4,6,12,.7)_38%,rgba(4,6,12,.05)_70%)] max-lg:bg-[linear-gradient(180deg,rgba(4,6,12,.35),rgba(4,6,12,.8)_55%,#04060c)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-void" />

      <div className="container-x relative z-10">
        <div className="max-w-[760px]">
          <motion.p {...up(0.1)} className="eyebrow">
            {profile.name} · {profile.role} · Hyderabad, India
          </motion.p>
          <h1 id="hero-title" className="mt-6 font-display text-[clamp(40px,7.2vw,92px)] font-bold leading-[0.95] tracking-[-0.04em]" aria-label={profile.heading}>
            {words.map((w, i) => (
              <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                <motion.span
                  className={`inline-block ${w === 'CLOUD' || w === 'INFRASTRUCTURE' ? 'grad-text' : ''}`}
                  initial={{ y: reduce ? 0 : '110%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1, ease, delay: 0.25 + i * 0.08 }}
                >
                  {w}
                  {i < words.length - 1 ? ' ' : ''}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p {...up(0.85)} className="mt-6 font-mono text-[13px] leading-relaxed tracking-wide text-cyan/90 sm:text-sm">
            {profile.subtitle.split(' | ').map((s, i, a) => (
              <span key={s}>
                <span className="whitespace-nowrap">{s}</span>
                {i < a.length - 1 && (
                  <>
                    {' '}
                    <span className="mx-1 text-violet/80">|</span>{' '}
                  </>
                )}
              </span>
            ))}
          </motion.p>
          <motion.p {...up(1)} className="mt-6 max-w-[600px] text-[17px] leading-relaxed text-dim sm:text-lg">
            {profile.intro}
          </motion.p>
          <motion.div {...up(1.15)} className="mt-9 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="btn btn-pri"
              onClick={(e) => {
                e.preventDefault()
                scrollToId('projects')
              }}
            >
              Explore My Work <ArrowRight size={18} />
            </a>
            <a
              href="#contact"
              className="btn btn-ghost"
              onClick={(e) => {
                e.preventDefault()
                scrollToId('contact')
              }}
            >
              Let's Connect
            </a>
          </motion.div>
          <motion.dl {...up(1.3)} className="glass mt-12 grid max-w-[640px] grid-cols-2 gap-px overflow-hidden rounded-2xl sm:grid-cols-4">
            {profile.stats.map((s) => (
              <div key={s.label} className="flex flex-col bg-[#060a16]/60 px-5 py-4">
                <dt className="order-2 mt-1 text-[12px] text-dim">{s.label}</dt>
                <dd className="font-display text-3xl font-bold tracking-tight text-fg">
                  <CountUp to={s.value} decimals={s.decimals} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>

      <HeroHud />

      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault()
          scrollToId('about')
        }}
        className="scroll-cue absolute bottom-8 left-1/2 z-10 -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-mono tracking-[.25em] text-dim hover:text-cyan"
        aria-label="Scroll to About"
      >
        <span className="relative flex h-10 w-6 justify-center rounded-full border border-dim/50 pt-2">
          <span className="h-2 w-1 rounded-full bg-cyan" style={{ animation: 'scrollcue 1.8s ease-in-out infinite' }} />
        </span>
        SCROLL
        <ChevronDown size={14} className="-mt-1 opacity-60" />
      </a>
    </section>
  )
}

/** Floating status panel that reads like a live control plane. */
function HeroHud() {
  const rows = [
    ['terraform apply', 'complete', 'text-ok'],
    ['actions / build', 'passed', 'text-ok'],
    ['trivy scan', '0 critical', 'text-ok'],
    ['argocd sync', 'healthy', 'text-ok'],
    ['istio mtls', 'strict', 'text-cyan'],
  ]
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay: 1.6, ease }}
      aria-hidden="true"
      className="glass absolute right-[4vw] bottom-24 z-10 hidden w-[290px] rounded-2xl p-4 font-mono text-[11.5px] xl:block"
      style={{ animation: 'floaty 7s ease-in-out infinite' }}
    >
      <div className="mb-3 flex items-center justify-between text-dim">
        <span className="flex gap-1.5">
          <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="flex items-center gap-2">
          <span className="live-dot" /> platform status
        </span>
      </div>
      {rows.map(([k, v, c], i) => (
        <motion.div
          key={k}
          className="flex justify-between border-t border-line py-1.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.9 + i * 0.25 }}
        >
          <span className="text-dim">$ {k}</span>
          <span className={c}>✓ {v}</span>
        </motion.div>
      ))}
    </motion.div>
  )
}
