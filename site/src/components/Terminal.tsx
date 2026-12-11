import { useEffect, useRef, useState, type ReactNode } from 'react'
import { credentials, education, experience, profile, projects, skillGroups } from '../data/profile'
import { useInView, useReducedMotion } from '../lib/device'
import { scrollToId } from '../lib/scroll'
import { SectionHead } from './ui'

type Line = { kind: 'in' | 'out'; text: ReactNode }

const allSkills = skillGroups.flatMap((g) => g.skills.map((s) => s.name))

function respond(raw: string): ReactNode | 'clear' {
  const cmd = raw.trim().replace(/\s+/g, ' ').toLowerCase()
  switch (cmd) {
    case '':
      return null
    case 'help':
      return (
        <div className="grid grid-cols-[150px_1fr] gap-x-4 max-sm:grid-cols-1">
          {[
            ['whoami', 'who I am'],
            ['mission', 'what drives me'],
            ['skills --list', 'my toolkit'],
            ['experience', 'where I work'],
            ['projects', 'what I have built'],
            ['certs', 'certifications'],
            ['education', 'degree'],
            ['kubectl get skills', 'skills, kubernetes style'],
            ['contact', 'how to reach me'],
            ['clear', 'clear the screen'],
          ].map(([c, d]) => (
            <div key={c} className="contents">
              <span className="text-cyan">{c}</span>
              <span className="text-dim">{d}</span>
            </div>
          ))}
        </div>
      )
    case 'whoami':
      return `${profile.name}, ${profile.role} at ${experience.company}`
    case 'mission':
      return 'Automating infrastructure. Building scalable, secure and reliable systems.'
    case 'skills':
    case 'skills --list':
    case 'skills -l':
      return allSkills.join(' | ')
    case 'kubectl get skills':
    case 'kubectl get pods':
      return (
        <div className="overflow-x-auto">
          <div className="grid min-w-[420px] grid-cols-[1.4fr_1fr_.6fr] gap-x-4">
            <span className="text-dim">NAME</span>
            <span className="text-dim">NAMESPACE</span>
            <span className="text-dim">STATUS</span>
            {skillGroups.flatMap((g) =>
              g.skills.slice(0, 3).map((s) => (
                <div key={s.name} className="contents">
                  <span>{s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>
                  <span className="text-violet">{g.id}</span>
                  <span className="text-ok">Running</span>
                </div>
              )),
            )}
          </div>
        </div>
      )
    case 'experience':
      return `${experience.role} · ${experience.company} · ${experience.period}`
    case 'projects':
      return projects.map((p, i) => `${i + 1}. ${p.title}`).join('\n')
    case 'certs':
    case 'certifications':
      return credentials.map((c) => `✓ ${c.title} (${c.issuer})`).join('\n')
    case 'education':
      return `${education.degree}, ${education.school}, ${education.period}, ${education.grade}`
    case 'contact':
      return (
        <span>
          email:{' '}
          <a className="text-cyan underline" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          {'\n'}linkedin:{' '}
          <a className="text-cyan underline" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            vaishno-allada
          </a>
          {'\n'}github:{' '}
          <a className="text-cyan underline" href={profile.github} target="_blank" rel="noopener noreferrer">
            {profile.githubHandle}
          </a>
        </span>
      )
    case 'sudo hire-me':
    case 'hire-me':
      setTimeout(() => scrollToId('contact'), 600)
      return 'Permission granted. Opening the contact channel...'
    case 'clear':
      return 'clear'
    default:
      return <span className="text-ember">command not found: {raw.trim()}. Type "help" to see commands.</span>
  }
}

const INTRO = ['whoami', 'skills --list', 'mission']

export function Terminal() {
  const reduced = useReducedMotion()
  const { ref, inView } = useInView<HTMLDivElement>('-20%')
  const [lines, setLines] = useState<Line[]>([{ kind: 'out', text: 'vaishno-os v2.0 · type "help" and press Enter' }])
  const [typing, setTyping] = useState('')
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(true)
  const [hist, setHist] = useState<string[]>([])
  const [hi, setHi] = useState(-1)
  const played = useRef(false)
  const box = useRef<HTMLDivElement>(null)
  const inp = useRef<HTMLInputElement>(null)

  const exec = (c: string) => {
    const out = respond(c)
    if (out === 'clear') return setLines([])
    setLines((l) => [...l, { kind: 'in', text: c }, ...(out === null ? [] : [{ kind: 'out' as const, text: out }])])
  }

  useEffect(() => {
    if (!inView || played.current) return
    played.current = true
    if (reduced) {
      INTRO.forEach(exec)
      setBusy(false)
      return
    }
    let cancelled = false
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      await sleep(400)
      for (const c of INTRO) {
        for (let i = 1; i <= c.length; i++) {
          if (cancelled) return
          setTyping(c.slice(0, i))
          await sleep(55 + Math.random() * 50)
        }
        await sleep(250)
        setTyping('')
        exec(c)
        await sleep(650)
      }
      setBusy(false)
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced])

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [lines, typing])

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      exec(input)
      if (input.trim()) setHist((h) => [...h, input])
      setHi(-1)
      setInput('')
    } else if (e.key === 'ArrowUp' && hist.length) {
      e.preventDefault()
      const n = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1)
      setHi(n)
      setInput(hist[n])
    } else if (e.key === 'ArrowDown' && hi >= 0) {
      e.preventDefault()
      const n = hi + 1
      if (n >= hist.length) {
        setHi(-1)
        setInput('')
      } else {
        setHi(n)
        setInput(hist[n])
      }
    }
  }

  const prompt = (
    <span className="shrink-0 select-none">
      <span className="text-ok">vaishno</span>
      <span className="text-dim">@</span>
      <span className="text-cyan">devops</span>
      <span className="text-dim">:~$</span>
    </span>
  )

  return (
    <section id="terminal" className="relative overflow-hidden py-28 md:py-36" aria-labelledby="terminal-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_60%,rgba(34,211,238,.09),transparent_70%)]" />
      <div className="container-x relative">
        <SectionHead titleId="terminal-title" eyebrow="06 / Interactive terminal" title="Talk to my shell." sub='It runs real commands about me. Try "help", "kubectl get skills" or "sudo hire-me".' />
        <div ref={ref} className="mx-auto max-w-4xl [perspective:1600px]">
          <div
            className="border-glow relative overflow-hidden rounded-2xl border border-line bg-[#03060d]/90 shadow-[0_40px_120px_-40px_rgba(34,211,238,.45)] backdrop-blur-xl transition-transform duration-700 md:[transform:rotateX(6deg)] md:hover:[transform:rotateX(0deg)]"
            onClick={() => !busy && inp.current?.focus()}
          >
            <div className="flex items-center gap-2 border-b border-line bg-[#070c19] px-4 py-3">
              <i className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <i className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <i className="h-3 w-3 rounded-full bg-[#28c840]" />
              <span className="ml-3 font-mono text-[12px] text-dim">vaishno@devops: ~ · zsh</span>
            </div>
            <div ref={box} className="h-[380px] overflow-y-auto p-5 font-mono text-[13px] leading-[1.75] sm:text-[13.5px]" role="log" aria-live="polite" aria-label="Terminal output">
              {lines.map((l, i) =>
                l.kind === 'in' ? (
                  <div key={i} className="mt-2 flex gap-2">
                    {prompt}
                    <span className="break-all text-fg">{l.text}</span>
                  </div>
                ) : (
                  <div key={i} className="whitespace-pre-wrap break-words text-fg/80">
                    {l.text}
                  </div>
                ),
              )}
              <div className="mt-2 flex items-center gap-2">
                {prompt}
                {busy ? (
                  <span className="text-fg">
                    {typing}
                    <span className="caret ml-0.5" />
                  </span>
                ) : (
                  <label className="flex flex-1 items-center">
                    <span className="sr-only">Type a terminal command</span>
                    <input
                      ref={inp}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={onKey}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      enterKeyHint="go"
                      className="w-full flex-1 bg-transparent text-fg caret-cyan outline-none"
                      placeholder="type help"
                    />
                  </label>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line bg-[#070c19] px-4 py-3">
              {['help', 'whoami', 'skills --list', 'kubectl get skills', 'projects', 'contact'].map((c) => (
                <button key={c} disabled={busy} onClick={() => exec(c)} className="rounded-md border border-line px-2.5 py-1 font-mono text-[11.5px] text-dim transition hover:border-cyan/50 hover:text-cyan disabled:opacity-40">
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
