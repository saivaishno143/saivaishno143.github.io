import { AnimatePresence, motion } from 'framer-motion'
import { Cpu, GitBranch, Infinity as Loop, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { about, education, experience } from '../data/profile'
import { SceneFrame, lazyScene } from './SceneFrame'
import { RackFallback } from './Fallbacks'
import { Reveal, SectionHead } from './ui'

const RackScene = lazyScene(() => import('../scenes/RackScene'))
const icons = { philosophy: GitBranch, automation: Loop, mindset: Cpu, reliability: ShieldCheck } as const

export function About() {
  const [tab, setTab] = useState(about.pillars[0].key)
  const current = about.pillars.find((p) => p.key === tab)!
  return (
    <section id="about" className="relative py-28 md:py-36" aria-labelledby="about-title">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <SectionHead titleId="about-title" eyebrow="01 / About" title="Infrastructure that runs itself, reliably." />
          <Reveal>
            <p className="text-lg leading-relaxed text-fg/85">{about.summary}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="How I work">
              {about.pillars.map((p) => {
                const Icon = icons[p.key as keyof typeof icons]
                const on = p.key === tab
                return (
                  <button
                    key={p.key}
                    role="tab"
                    id={`tab-${p.key}`}
                    aria-selected={on}
                    aria-controls="about-panel"
                    onClick={() => setTab(p.key)}
                    className={`relative flex flex-col items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[13px] font-medium transition ${on ? 'border-cyan/50 text-fg' : 'border-line text-dim hover:border-cyan/30 hover:text-fg'}`}
                  >
                    {on && <motion.span layoutId="about-tab" className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-br from-cyan/15 to-violet/10" />}
                    <Icon size={18} className={on ? 'text-cyan' : ''} />
                    {p.title}
                  </button>
                )
              })}
            </div>
          </Reveal>
          <div id="about-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="glass relative mt-3 min-h-[132px] overflow-hidden rounded-2xl p-6">
            <AnimatePresence mode="wait">
              <motion.p
                key={tab}
                initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                transition={{ duration: 0.35 }}
                className="text-[16px] leading-relaxed text-fg/90"
              >
                {current.text}
              </motion.p>
            </AnimatePresence>
          </div>
          <Reveal delay={0.15}>
            <dl className="mt-8 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-mono text-[11px] tracking-widest text-mute">NOW</dt>
                <dd className="mt-1 text-fg">
                  {experience.role}, {experience.company}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-widest text-mute">BASED IN</dt>
                <dd className="mt-1 text-fg">Hyderabad, India</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-widest text-mute">EDUCATION</dt>
                <dd className="mt-1 text-fg">B.Tech CSE, {education.grade.replace(' / 10', '')}</dd>
              </div>
            </dl>
          </Reveal>
        </div>
        <Reveal className="relative">
          <div className="border-glow relative aspect-square w-full overflow-hidden rounded-[28px] border border-line bg-[radial-gradient(circle_at_50%_40%,#0b1a36,#050914_70%)]">
            <SceneFrame scene={RackScene} className="absolute inset-0" label="3D server racks with blinking status lights on a holographic platform" fallback={<RackFallback />} />
            <div className="pointer-events-none absolute left-5 top-5 font-mono text-[11px] tracking-widest text-cyan/80">RACK-01 · ONLINE</div>
            <div className="pointer-events-none absolute right-5 bottom-5 flex items-center gap-2 font-mono text-[11px] tracking-widest text-ok/90">
              <span className="live-dot" /> ALL SYSTEMS NOMINAL
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
