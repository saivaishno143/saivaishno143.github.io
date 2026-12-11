import { Component, Suspense, lazy, type ComponentType, type ReactNode, type LazyExoticComponent } from 'react'
import { hasWebGL, useInView, useReducedMotion } from '../lib/device'

export type SceneProps = { active: boolean; reduced: boolean }

/** Falls back to the static art if a 3D scene fails (for example a lost WebGL context). */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('3D scene disabled, showing fallback:', err)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * Mounts a lazily loaded 3D scene only when it scrolls near the screen,
 * pauses it when off screen, and shows a static fallback without WebGL.
 */
export function SceneFrame<P extends object = object>({
  scene,
  fallback,
  className = '',
  label,
  extra,
  decorative = false,
}: {
  scene: LazyExoticComponent<ComponentType<SceneProps & P>>
  fallback: ReactNode
  className?: string
  label: string
  extra?: P
  decorative?: boolean
}) {
  const { ref, inView, seen } = useInView<HTMLDivElement>('300px')
  const reduced = useReducedMotion()
  const gl = hasWebGL()
  const Scene = scene as unknown as ComponentType<SceneProps & P>
  const still = <div className="absolute inset-0">{fallback}</div>
  return (
    <div ref={ref} className={className} {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}>
      {gl && seen ? (
        <SceneBoundary fallback={still}>
          <Suspense fallback={still}>
            <Scene {...(extra as P)} active={inView} reduced={reduced} />
          </Suspense>
        </SceneBoundary>
      ) : (
        still
      )}
    </div>
  )
}

export const lazyScene = <P extends object = object>(loader: () => Promise<{ default: ComponentType<SceneProps & P> }>) => lazy(loader)
