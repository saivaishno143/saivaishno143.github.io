import { AnimatePresence, motion } from 'framer-motion'
import { MousePointerClick } from 'lucide-react'
import { useState } from 'react'
import { skillGroups, type Skill } from '../data/profile'
import { SceneFrame, lazyScene } from './SceneFrame'
import { SectionHead } from './ui'
import type { SkillSceneProps } from '../scenes/SkillScene'

const SkillScene = lazyScene<SkillSceneProps>(() => import('../scenes/SkillScene'))

function SkillFallback({ selected }: { selected: string }) {
  return (
    <div className="grid h-full place-items-center">
      <div className="relative h-[80%] w-[80%]">
        {skillGroups.map((g, i) => {
          const a = (i / skillGroups.length) * Math.PI * 2
          return (
            <span
              key={g.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border px-2 py-1 font-mono text-[11px]"
              style={{ left: `${50 + Math.sin(a) * 40}%`, top: `${50 - Math.cos(a) * 40}%`, color: g.color, borderColor: `${g.color}66`, background: g.id === selected ? `${g.color}22` : 'transparent' }}
            >
              {g.title.replace('Cloud Platform: ', '')}
            </span>
          )
        })}
        <span className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-cyan/40 bg-cyan/10 font-mono text-[10px] tracking-widest text-cyan">
          DEVOPS CORE
        </span>
      </div>
    </div>
  )
}

export function Skills() {
  const [selected, setSelected] = useState(skillGroups[0].id)
  const [hover, setHover] = useState<{ group: string; skill: Skill } | null>(null)
  const group = skillGroups.find((g) => g.id === selected)!
  const total = skillGroups.reduce((n, g) => n + g.skills.length, 0)

  return (
    <section id="skills" className="relative overflow-hidden py-28 md:py-36" aria-labelledby="skills-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_30%_50%,rgba(59,130,246,.12),transparent_70%)]" />
      <div className="container-x relative">
        <SectionHead titleId="skills-title"
          eyebrow="02 / Skill universe"
          title="A connected ecosystem, not a list."
          sub={`${total} technologies I use in production, grouped into six systems. Pick a system, then explore its tools in 3D or in the list.`}
        />
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <div className="glass relative h-[420px] overflow-hidden rounded-[28px] sm:h-[520px] lg:h-[620px]">
            <SceneFrame
              scene={SkillScene}
              extra={{ selected, onSelect: setSelected, onHoverSkill: setHover }}
              className="absolute inset-0"
              label="Interactive 3D skill universe"
              decorative
              fallback={<SkillFallback selected={selected} />}
            />
            <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 font-mono text-[11px] tracking-widest text-dim">
              <MousePointerClick size={14} /> HOVER A NODE · CLICK A SYSTEM
            </div>
            <AnimatePresence>
              {hover && (
                <motion.div
                  key={hover.skill.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="glass pointer-events-none absolute inset-x-5 bottom-5 rounded-2xl p-4"
                >
                  <p className="font-display text-lg font-semibold" style={{ color: skillGroups.find((g) => g.id === hover.group)?.color }}>
                    {hover.skill.name}
                  </p>
                  <p className="mt-1 text-sm text-fg/85">{hover.skill.desc}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Skill systems">
              {skillGroups.map((g) => {
                const on = g.id === selected
                return (
                  <button
                    key={g.id}
                    role="tab"
                    aria-selected={on}
                    aria-controls="skill-panel"
                    id={`skill-tab-${g.id}`}
                    onClick={() => setSelected(g.id)}
                    className="relative rounded-full border px-3.5 py-2 text-[13px] font-medium transition"
                    style={{ borderColor: on ? g.color : 'rgba(148,197,255,.14)', color: on ? '#04060c' : '#c7d6f0', background: on ? g.color : 'rgba(10,18,36,.5)' }}
                  >
                    {g.title.replace('Cloud Platform: ', '')}
                  </button>
                )
              })}
            </div>
            <div id="skill-panel" role="tabpanel" aria-labelledby={`skill-tab-${selected}`} className="glass relative flex-1 overflow-hidden rounded-[28px] p-6">
              <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl" style={{ background: `${group.color}26` }} />
              <AnimatePresence mode="wait">
                <motion.div key={group.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-2xl font-semibold" style={{ color: group.color }}>
                      {group.title}
                    </h3>
                    <span className="font-mono text-xs text-mute">{String(group.skills.length).padStart(2, '0')} tools</span>
                  </div>
                  <ul className="mt-5 grid gap-2">
                    {group.skills.map((s, i) => (
                      <motion.li
                        key={s.name}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="group rounded-xl border border-line bg-[#060b18]/60 px-4 py-3 transition hover:-translate-y-0.5 hover:border-[var(--c)] hover:bg-[#0a1428]"
                        style={{ ['--c' as string]: `${group.color}99` }}
                        tabIndex={0}
                        onMouseEnter={() => setHover({ group: group.id, skill: s })}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover({ group: group.id, skill: s })}
                        onBlur={() => setHover(null)}
                      >
                        <div className="flex items-center gap-3">
                          <span className="h-2 w-2 rounded-full transition group-hover:scale-150" style={{ background: group.color, boxShadow: `0 0 12px ${group.color}` }} />
                          <span className="font-medium text-fg">{s.name}</span>
                          {s.core && <span className="ml-auto font-mono text-[10px] tracking-widest text-mute">CORE</span>}
                        </div>
                        <p className="mt-1.5 pl-5 text-[13.5px] leading-relaxed text-dim">{s.desc}</p>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
