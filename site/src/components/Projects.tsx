import { ArrowUpRight, CheckCircle2, ChevronRight } from 'lucide-react'
import { profile, projects, type Project } from '../data/profile'
import { GithubIcon, Reveal, RevealText, SectionHead, useSpotlight } from './ui'

/** GitOps platform: Terraform base, EKS cluster, ArgoCD sync loop, observability ring. */
function GitOpsVisual() {
  return (
    <svg viewBox="0 0 560 400" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="gv-a" x1="0" x2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
        <radialGradient id="gv-g">
          <stop offset="0" stopColor="#22d3ee" stopOpacity=".35" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="200" r="190" fill="url(#gv-g)" />
      {/* terraform layer */}
      <g transform="translate(300 300)">
        <polygon points="-200,0 0,-70 200,0 0,70" fill="#0d1a35" stroke="#fb923c" strokeOpacity=".7" />
        <text x="0" y="40" textAnchor="middle" fill="#fdba74" fontFamily="JetBrains Mono Variable,monospace" fontSize="12">terraform · aws vpc</text>
      </g>
      {/* EKS cluster hex */}
      <g transform="translate(300 200)">
        <polygon points="-110,0 -55,-60 55,-60 110,0 55,60 -55,60" fill="#091428" stroke="url(#gv-a)" strokeWidth="2.5" />
        {[[-50, -18], [-10, -28], [30, -18], [-30, 14], [10, 4], [50, 14]].map(([x, y], i) => (
          <g key={i} style={{ animation: `floaty ${3 + (i % 3)}s ease-in-out ${i * 0.3}s infinite` }}>
            <rect x={x - 14} y={y - 12} width="28" height="24" rx="5" fill="#1e3a8a" stroke="#60a5fa" />
          </g>
        ))}
        <text x="0" y="46" textAnchor="middle" fill="#a5f3fc" fontFamily="JetBrains Mono Variable,monospace" fontSize="12">amazon eks · helm</text>
      </g>
      {/* git repo */}
      <g transform="translate(70 80)">
        <rect x="-44" y="-26" width="88" height="52" rx="10" fill="#0b1226" stroke="#a855f7" />
        <text x="0" y="5" textAnchor="middle" fill="#e9d5ff" fontFamily="JetBrains Mono Variable,monospace" fontSize="12">git repo</text>
      </g>
      {/* argocd */}
      <g transform="translate(150 200)">
        <circle r="30" fill="#0b1226" stroke="#22d3ee" />
        <path d="M-14 -4a14 14 0 0 1 26-6M14 4a14 14 0 0 1-26 6" stroke="#22d3ee" strokeWidth="2.5" fill="none" style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'spin 3s linear infinite' }} />
        <text x="0" y="48" textAnchor="middle" fill="#a5f3fc" fontFamily="JetBrains Mono Variable,monospace" fontSize="12">argocd</text>
      </g>
      <path className="flow-line" d="M100 100 Q130 150 142 172" stroke="#a855f7" strokeWidth="2" fill="none" />
      <path className="flow-line" d="M180 200 L190 200" stroke="#22d3ee" strokeWidth="2" fill="none" />
      {/* observability */}
      <g transform="translate(480 90)">
        <rect x="-56" y="-34" width="112" height="68" rx="12" fill="#0b1226" stroke="#34d399" strokeOpacity=".8" />
        <polyline points="-40,14 -22,0 -6,8 10,-12 26,-4 40,-18" fill="none" stroke="#34d399" strokeWidth="2.5" className="flow-line" />
        <text x="0" y="-16" textAnchor="middle" fill="#6ee7b7" fontFamily="JetBrains Mono Variable,monospace" fontSize="11">grafana</text>
      </g>
      <path className="flow-line" d="M410 180 Q450 150 470 126" stroke="#34d399" strokeWidth="2" fill="none" />
    </svg>
  )
}

/** CI/CD pipeline: lanes with quality and security gates. */
function CicdVisual() {
  const lanes = ['code', 'sonarqube', 'trivy', 'docker', 'helm', 'k8s']
  return (
    <svg viewBox="0 0 560 400" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="cv-a" x1="0" x2="1">
          <stop offset="0" stopColor="#a855f7" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      {[90, 160, 230].map((y, r) => (
        <g key={y} opacity={1 - r * 0.25}>
          <line x1="40" x2="520" y1={y} y2={y} stroke="#1e293b" strokeWidth="14" strokeLinecap="round" />
          <line x1="40" x2="520" y1={y} y2={y} stroke="url(#cv-a)" strokeWidth="2" className="flow-line" style={{ animationDuration: `${1 + r * 0.4}s` }} />
        </g>
      ))}
      {lanes.map((l, i) => {
        const x = 60 + i * 88
        const gate = l === 'sonarqube' || l === 'trivy'
        return (
          <g key={l} transform={`translate(${x} 160)`}>
            <rect x="-34" y={gate ? -100 : -26} width="68" height={gate ? 200 : 52} rx="12" fill={gate ? 'rgba(168,85,247,.10)' : '#0b1226'} stroke={gate ? '#a855f7' : '#334155'} strokeDasharray={gate ? '4 4' : undefined} />
            {gate && (
              <path d="M0 -70l14 6v10c0 9-6 15-14 18-8-3-14-9-14-18v-10z" fill="#a855f7" fillOpacity=".25" stroke="#c084fc" style={{ animation: 'floaty 3s ease-in-out infinite' }} />
            )}
            <text y={gate ? 86 : 4} textAnchor="middle" fill={gate ? '#e9d5ff' : '#cbd5e1'} fontFamily="JetBrains Mono Variable,monospace" fontSize="11">
              {l}
            </text>
          </g>
        )
      })}
      <g transform="translate(40 320)">
        <rect width="480" height="52" rx="12" fill="#07101f" stroke="#34d399" strokeOpacity=".5" />
        <text x="16" y="31" fill="#6ee7b7" fontFamily="JetBrains Mono Variable,monospace" fontSize="12">prometheus · grafana · elk</text>
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={250 + i * 14} y={40 - ((i * 7) % 24) - 6} width="8" height={((i * 7) % 24) + 6} rx="2" fill="#34d399" fillOpacity=".7" />
        ))}
      </g>
    </svg>
  )
}

function ProjectCard({ p, i }: { p: Project; i: number }) {
  const tilt = useSpotlight<HTMLDivElement>(6)
  const flip = i % 2 === 1
  const Visual = p.id === 'gitops' ? GitOpsVisual : CicdVisual
  return (
    <article className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14" aria-labelledby={`p-${p.id}`}>
      <Reveal className={flip ? 'lg:order-2' : ''}>
        <div
          ref={tilt}
          className={`spot relative aspect-[7/5] overflow-hidden rounded-[28px] border border-line transition-transform duration-300 will-change-transform ${
            p.id === 'gitops' ? 'bg-[radial-gradient(circle_at_30%_20%,#0e2244,#050914_70%)]' : 'bg-[linear-gradient(140deg,#140a2a,#050914_60%,#04131a)]'
          }`}
        >
          <div className="grid-bg absolute inset-0 opacity-70" />
          <div className="relative h-full w-full p-4">
            <Visual />
          </div>
          <span className="absolute left-5 top-5 rounded-full border border-line bg-[#04060c]/70 px-3 py-1 font-mono text-[11px] tracking-widest text-dim">
            CASE STUDY 0{i + 1}
          </span>
        </div>
      </Reveal>
      <div>
        <Reveal>
          <p className="font-mono text-[12px] tracking-widest text-cyan">{p.tagline}</p>
        </Reveal>
        <RevealText id={`p-${p.id}`} as="h3" text={p.title} className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Reveal className="glass rounded-2xl p-5">
            <p className="font-mono text-[11px] tracking-widest text-ember">THE PROBLEM</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-fg/85">{p.problem}</p>
          </Reveal>
          <Reveal className="glass rounded-2xl p-5" delay={0.08}>
            <p className="font-mono text-[11px] tracking-widest text-cyan">THE SOLUTION</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-fg/85">{p.solution}</p>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <p className="mt-6 font-mono text-[11px] tracking-widest text-mute">ARCHITECTURE</p>
          <ol className="mt-2 flex flex-wrap items-center gap-1.5 text-[13px]">
            {p.architecture.map((a, k) => (
              <li key={a} className="flex items-center gap-1.5">
                <span className="rounded-lg border border-cyan/25 bg-cyan/5 px-2.5 py-1 text-cyan/90">{a}</span>
                {k < p.architecture.length - 1 && <ChevronRight size={14} className="text-mute" />}
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-6 font-mono text-[11px] tracking-widest text-mute">KEY ACHIEVEMENTS</p>
          <ul className="mt-2 grid gap-2">
            {p.achievements.map((a) => (
              <li key={a} className="flex gap-2.5 text-[14.5px] leading-relaxed text-fg/85">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-ok" />
                {a}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.14}>
          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies used">
            {p.tech.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-7 !h-11 !px-5 !text-[14px]">
            <GithubIcon width={16} height={16} /> See my GitHub <ArrowUpRight size={15} />
          </a>
        </Reveal>
      </div>
    </article>
  )
}

export function Projects() {
  return (
    <section id="projects" className="relative py-28 md:py-36" aria-labelledby="projects-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_20%,rgba(168,85,247,.10),transparent_70%)]" />
      <div className="container-x relative">
        <SectionHead titleId="projects-title" eyebrow="04 / Projects" title="Platforms built end to end." sub="Two engineering case studies, from infrastructure code to monitored production." />
        <div className="grid gap-28">
          {projects.map((p, i) => (
            <ProjectCard key={p.id} p={p} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
