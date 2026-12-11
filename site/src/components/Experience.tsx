import { Award, Briefcase, GraduationCap, MapPin } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { credentials, education, experience } from '../data/profile'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { Reveal, SectionHead, useSpotlight } from './ui'

function Milestone({ icon: Icon, color, children }: { icon: typeof Briefcase; color: string; children: React.ReactNode }) {
  return (
    <li className="milestone relative pl-14 md:pl-20">
      <span
        className="ms-dot absolute left-0 top-1 grid h-10 w-10 place-items-center rounded-xl border bg-[#060a16] md:left-[6px]"
        style={{ borderColor: `${color}99`, color, boxShadow: `0 0 0 6px #04060c, 0 0 30px -4px ${color}` }}
      >
        <Icon size={18} />
      </span>
      {children}
    </li>
  )
}

function Win({ title, text, i }: { title: string; text: string; i: number }) {
  const ref = useSpotlight<HTMLDivElement>(4)
  return (
    <Reveal delay={(i % 3) * 0.06}>
      <div ref={ref} className="spot glass h-full rounded-2xl p-5 transition-transform duration-300">
        <p className="font-mono text-[11px] text-violet">{String(i + 1).padStart(2, '0')}</p>
        <h4 className="mt-2 font-display text-[17px] font-semibold">{title}</h4>
        <p className="mt-2 text-[14px] leading-relaxed text-dim">{text}</p>
      </div>
    </Reveal>
  )
}

export function Experience() {
  const line = useRef<HTMLSpanElement>(null)
  const wrap = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (!line.current || !wrap.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo(line.current, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top 70%', end: 'bottom 70%', scrub: true } })
      gsap.utils.toArray<HTMLElement>('.ms-dot').forEach((d) =>
        gsap.from(d, { scale: 0.4, opacity: 0, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: d, start: 'top 80%' } }),
      )
    })
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [])
  return (
    <section id="experience" className="relative py-28 md:py-36" aria-labelledby="experience-title">
      <div className="container-x relative">
        <SectionHead titleId="experience-title" eyebrow="05 / Experience and certifications" title="The journey so far." />
        <ol ref={wrap} className="relative grid gap-16">
          <span aria-hidden="true" className="absolute left-[19px] top-2 bottom-2 w-px bg-line md:left-[25px]" />
          <span ref={line} aria-hidden="true" className="absolute left-[19px] top-2 bottom-2 w-[2px] origin-top bg-gradient-to-b from-cyan via-violet to-ember shadow-[0_0_16px_rgba(34,211,238,.8)] md:left-[25px]" />

          <Milestone icon={Briefcase} color="#22d3ee">
            <Reveal>
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-2 rounded-full border border-ok/40 bg-ok/10 px-3 py-1 font-mono text-[11px] text-ok">
                  <span className="live-dot" /> CURRENT ROLE
                </span>
                <span className="font-mono text-[12px] text-dim">{experience.period}</span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-bold tracking-tight">{experience.role}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 text-dim">
                <span className="text-fg">{experience.company}</span>
                <span className="flex items-center gap-1 text-sm">
                  <MapPin size={14} /> {experience.place}
                </span>
              </p>
            </Reveal>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {experience.highlights.map((h, i) => (
                <Win key={h.title} {...h} i={i} />
              ))}
            </div>
          </Milestone>

          <Milestone icon={Award} color="#a855f7">
            <Reveal>
              <p className="font-mono text-[12px] text-dim">Certifications</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">Certified in cloud native and AWS</h3>
            </Reveal>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {credentials.map((c, i) => (
                <Reveal key={c.title} delay={i * 0.08}>
                  <div className="border-glow glass flex items-center gap-4 rounded-2xl p-5">
                    <svg viewBox="0 0 60 66" className="h-14 w-14 shrink-0" aria-hidden="true">
                      <path d="M30 2l27 15v32L30 64 3 49V17z" fill="#0b1226" stroke={i ? '#fb923c' : '#a855f7'} strokeWidth="2" />
                      <text x="30" y="38" textAnchor="middle" fill={i ? '#fdba74' : '#d8b4fe'} fontFamily="Space Grotesk Variable,sans-serif" fontWeight="700" fontSize={i ? 11 : 12}>
                        {i ? 'AWS' : 'KCNA'}
                      </text>
                    </svg>
                    <div>
                      <p className="font-display text-[17px] font-semibold leading-snug">{c.title}</p>
                      <p className="mt-1 text-sm text-dim">{c.issuer}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </Milestone>

          <Milestone icon={GraduationCap} color="#fb923c">
            <Reveal>
              <p className="font-mono text-[12px] text-dim">{education.period}</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">{education.degree}</h3>
              <p className="mt-1 text-dim">{education.school}</p>
              <p className="mt-4 inline-flex items-baseline gap-2 rounded-xl border border-ember/30 bg-ember/5 px-4 py-2">
                <span className="font-display text-3xl font-bold text-ember">8.5</span>
                <span className="text-sm text-dim">/ 10 CGPA</span>
              </p>
            </Reveal>
          </Milestone>
        </ol>
      </div>
    </section>
  )
}
