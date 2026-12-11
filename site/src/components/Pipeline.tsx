import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Box, Check, Database, FlaskConical, GitCommitHorizontal, GitFork, Hammer, Loader2, Play, Ship } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { pipeline } from '../data/profile'
import { gsap } from '../lib/scroll'
import { useInView, useReducedMotion } from '../lib/device'
import { SectionHead } from './ui'

const icons = [GitCommitHorizontal, GitFork, Hammer, FlaskConical, Box, Database, Ship, Activity]
type Status = 'idle' | 'run' | 'ok'

export function Pipeline() {
  const n = pipeline.length
  const reduced = useReducedMotion()
  const { ref, inView } = useInView<HTMLDivElement>('0px 0px -30% 0px')
  const [status, setStatus] = useState<Status[]>(() => Array(n).fill(reduced ? 'ok' : 'idle'))
  const [logs, setLogs] = useState<{ t: string; s: string; ok: boolean }[]>([])
  const [focus, setFocus] = useState(6)
  const [runId, setRunId] = useState(0)
  const [done, setDone] = useState(reduced)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const fills = useRef<(HTMLSpanElement | null)[]>([])
  const started = useRef(false)

  const run = () => {
    tl.current?.kill()
    setStatus(Array(n).fill('idle'))
    setLogs([])
    setDone(false)
    fills.current.forEach((f) => f && gsap.set(f, { '--p': 0 }))
    const t = gsap.timeline()
    const stamp = () => new Date().toTimeString().slice(0, 8)
    pipeline.forEach((st, i) => {
      t.call(() => {
        setStatus((s) => s.map((v, k) => (k === i ? 'run' : v)))
        setFocus(i)
        setLogs((l) => [...l, { t: stamp(), s: `[${st.id}] ${st.tool}: running`, ok: false }])
      })
      t.to({}, { duration: 0.55 })
      t.call(() => {
        setStatus((s) => s.map((v, k) => (k === i ? 'ok' : v)))
        setLogs((l) => [...l.slice(0, -1), { t: stamp(), s: `[${st.id}] ${st.log}`, ok: true }])
      })
      const f = fills.current[i]
      if (f && i < n - 1) t.to(f, { '--p': 1, duration: 0.35, ease: 'power2.inOut' })
    })
    t.call(() => {
      setLogs((l) => [...l, { t: stamp(), s: 'deployment successful · release is live', ok: true }])
      setDone(true)
    })
    tl.current = t
    setRunId((r) => r + 1)
  }

  useEffect(() => {
    if (reduced) {
      fills.current.forEach((f) => f && gsap.set(f, { '--p': 1 }))
      setLogs(pipeline.map((st) => ({ t: '--:--:--', s: `[${st.id}] ${st.log}`, ok: true })))
      return
    }
    if (inView && !started.current) {
      started.current = true
      run()
    }
    if (tl.current) inView ? tl.current.resume() : tl.current.pause()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced])

  useEffect(() => () => void tl.current?.kill(), [])

  const logBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (logBox.current) logBox.current.scrollTop = logBox.current.scrollHeight
  }, [logs])

  const st = pipeline[focus]
  return (
    <section id="pipeline" className="relative overflow-hidden py-28 md:py-36" aria-labelledby="pipeline-title">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
      <div className="container-x relative">
        <SectionHead titleId="pipeline-title"
          eyebrow="03 / DevOps workflow"
          title="From commit to production, automatically."
          sub="This is how I ship software: every change flows through the same secure, observable pipeline. Hover or tap any stage to see what happens there."
        />
        <div ref={ref} className="glass relative overflow-hidden rounded-[28px] p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 font-mono text-[12px] text-dim">
              <span className="rounded-md border border-line px-2 py-1">workflow: release.yml</span>
              <span className="rounded-md border border-line px-2 py-1">run #{String(128 + runId).padStart(4, '0')}</span>
              <AnimatePresence mode="wait">
                {done ? (
                  <motion.span key="ok" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-1.5 rounded-md border border-ok/40 bg-ok/10 px-2 py-1 text-ok">
                    <Check size={13} /> success
                  </motion.span>
                ) : (
                  <motion.span key="run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1.5 rounded-md border border-cyan/40 bg-cyan/10 px-2 py-1 text-cyan">
                    <Loader2 size={13} className="animate-spin" /> running
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <button onClick={run} className="btn btn-ghost !h-10 !px-4 !text-[13px]" disabled={!done && !reduced}>
              <Play size={14} /> Run pipeline
            </button>
          </div>

          <ol className="relative grid grid-cols-1 gap-3 lg:grid-cols-8 lg:gap-0">
            {pipeline.map((p, i) => {
              const Icon = icons[i]
              const s = status[i]
              const on = focus === i
              return (
                <li key={p.id} className="relative flex lg:flex-col lg:items-center">
                  {i < n - 1 && (
                    <span
                      ref={(el) => {
                        fills.current[i] = el
                      }}
                      aria-hidden="true"
                      className="pipe-link absolute left-[27px] top-[56px] h-[calc(100%-44px)] w-[2px] lg:left-[calc(50%+30px)] lg:top-[28px] lg:h-[2px] lg:w-[calc(100%-60px)]"
                    />
                  )}
                  <button
                    onMouseEnter={() => setFocus(i)}
                    onFocus={() => setFocus(i)}
                    onClick={() => setFocus(i)}
                    aria-pressed={on}
                    className="group relative flex w-full items-center gap-4 text-left lg:flex-col lg:gap-3 lg:text-center"
                  >
                    <span
                      className={`relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl border transition-all duration-500 ${
                        s === 'ok' ? 'border-ok/60 bg-ok/10 text-ok shadow-[0_0_30px_-6px_rgba(52,211,153,.7)]' : s === 'run' ? 'border-cyan bg-cyan/15 text-cyan shadow-[0_0_36px_-4px_rgba(34,211,238,.9)]' : 'border-line bg-[#070d1c] text-dim'
                      } ${on ? 'scale-110 ring-2 ring-violet/60 ring-offset-2 ring-offset-[#060a16]' : ''}`}
                    >
                      {s === 'run' && <span className="absolute inset-0 animate-ping rounded-2xl border border-cyan/60" />}
                      <Icon size={22} />
                      {s === 'ok' && (
                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ok text-[#04120c]">
                          <Check size={12} strokeWidth={3} />
                        </motion.span>
                      )}
                    </span>
                    <span>
                      <span className="block font-display text-[15px] font-semibold leading-tight lg:text-[13.5px]">{p.title}</span>
                      <span className="mt-0.5 block font-mono text-[11.5px] text-dim lg:text-[10.5px]">{p.tool}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
            <div className="rounded-2xl border border-line bg-[#050913]/70 p-5" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={st.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                  <p className="font-mono text-[11px] tracking-widest text-violet">
                    STAGE {focus + 1} OF {n}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold">{st.title}</h3>
                  <p className="mt-1 font-mono text-[12.5px] text-cyan">{st.tool}</p>
                  <p className="mt-3 leading-relaxed text-dim">{st.desc}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div ref={logBox} className="h-[190px] overflow-y-auto rounded-2xl border border-line bg-[#03060d] p-4 font-mono text-[12px] leading-[1.9]" aria-label="Pipeline log" role="log">
              {logs.map((l, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-mute">{l.t}</span>
                  <span className={l.ok ? 'text-ok' : 'text-cyan'}>{l.ok ? '✓' : '›'}</span>
                  <span className="text-fg/85">{l.s}</span>
                </div>
              ))}
              {!done && <span className="caret" />}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
