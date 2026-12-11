import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Skills } from './components/Skills'
import { Pipeline } from './components/Pipeline'
import { Projects } from './components/Projects'
import { Experience } from './components/Experience'
import { Terminal } from './components/Terminal'
import { Contact } from './components/Contact'
import { Cursor } from './components/Cursor'
import { startSmoothScroll, scrollToId } from './lib/scroll'

export default function App() {
  useEffect(() => {
    const stop = startSmoothScroll()
    document.getElementById('boot')?.classList.add('done')
    const id = location.hash.slice(1)
    if (id) setTimeout(() => scrollToId(id), 300)
    return stop
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-cyan focus:px-4 focus:py-2 focus:text-void">
        Skip to content
      </a>
      <div className="noise">
        <Nav />
        <main id="main">
          <Hero />
          <About />
          <Skills />
          <Pipeline />
          <Projects />
          <Experience />
          <Terminal />
          <Contact />
        </main>
        <Cursor />
      </div>
    </MotionConfig>
  )
}
