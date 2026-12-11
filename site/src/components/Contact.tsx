import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Mail, MapPin } from 'lucide-react'
import { useState } from 'react'
import { profile } from '../data/profile'
import { SceneFrame, lazyScene } from './SceneFrame'
import { GlobeFallback } from './Fallbacks'
import { GithubIcon, LinkedinIcon, Reveal, RevealText } from './ui'

const GlobeScene = lazyScene(() => import('../scenes/GlobeScene'))

export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      location.href = `mailto:${profile.email}`
    }
  }
  const socials = [
    { label: 'LinkedIn', href: profile.linkedin, Icon: LinkedinIcon, sub: 'vaishno-allada' },
    { label: 'GitHub', href: profile.github, Icon: GithubIcon, sub: profile.githubHandle },
  ]
  return (
    <section id="contact" className="relative overflow-hidden py-28 md:py-36" aria-labelledby="contact-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_70%_50%,rgba(34,211,238,.12),transparent_70%)]" />
      <div className="container-x relative">
        <div className="glass relative overflow-hidden rounded-[36px] p-6 sm:p-10 lg:p-14">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <Reveal>
                <p className="eyebrow">07 / Contact · control center</p>
              </Reveal>
              <RevealText
                id="contact-title"
                as="h2"
                text={profile.closing}
                className="mt-5 font-display text-[clamp(32px,4.6vw,60px)] font-bold leading-[1.02] tracking-[-0.03em]"
              />
              <Reveal delay={0.15}>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-dim">
                  Building a platform, scaling Kubernetes, or automating a release process? I would like to hear about it.
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a href={`mailto:${profile.email}`} className="btn btn-pri">
                    <Mail size={18} /> Email me
                  </a>
                  <button onClick={copy} className="btn btn-ghost" aria-live="polite">
                    {copied ? <Check size={16} className="text-ok" /> : <Copy size={16} />}
                    {copied ? 'Copied' : 'Copy email'}
                  </button>
                </div>
              </Reveal>
              <Reveal delay={0.25}>
                <dl className="mt-10 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-[#050913]/60 p-4">
                    <dt className="font-mono text-[11px] tracking-widest text-mute">EMAIL</dt>
                    <dd className="mt-1 break-all">
                      <a href={`mailto:${profile.email}`} className="text-fg hover:text-cyan">
                        {profile.email}
                      </a>
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-line bg-[#050913]/60 p-4">
                    <dt className="font-mono text-[11px] tracking-widest text-mute">LOCATION</dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-fg">
                      <MapPin size={15} className="text-ember" /> {profile.location}
                    </dd>
                  </div>
                </dl>
              </Reveal>
              <Reveal delay={0.3}>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {socials.map(({ label, href, Icon, sub }) => (
                    <li key={label}>
                      <motion.a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.98 }}
                        className="group flex items-center gap-4 rounded-2xl border border-line bg-[#050913]/60 p-4 transition-colors hover:border-cyan/50 hover:bg-cyan/5"
                      >
                        <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan transition group-hover:shadow-[0_0_24px_rgba(34,211,238,.6)]">
                          <Icon width={20} height={20} />
                        </span>
                        <span className="flex-1">
                          <span className="block font-medium text-fg">{label}</span>
                          <span className="block font-mono text-[12px] text-dim">{sub}</span>
                        </span>
                        <ArrowUpRight size={18} className="text-dim transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan" />
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
            <Reveal className="relative">
              <div className="relative mx-auto aspect-square w-full max-w-[520px]">
                <SceneFrame scene={GlobeScene} className="absolute inset-0" label="3D globe showing network connections from Hyderabad to cloud regions around the world. Drag to rotate." fallback={<GlobeFallback />} />
                <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-widest text-dim">DRAG TO ROTATE</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
      <footer className="container-x relative mt-16 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 text-sm text-dim sm:flex-row">
        <p>
          © {new Date().getFullYear()} {profile.name} · {profile.role}
        </p>
        <p className="font-mono text-[12px]">Built with React, Three.js and GSAP · shipped by GitHub Actions</p>
      </footer>
    </section>
  )
}
