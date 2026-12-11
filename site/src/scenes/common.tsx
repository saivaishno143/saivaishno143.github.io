import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/** Soft round sprite texture used for glows, particles and fake shadows. */
let glowTex: THREE.Texture | null = null
export function getGlowTexture() {
  if (glowTex) return glowTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.25, 'rgba(255,255,255,.55)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  glowTex = new THREE.CanvasTexture(c)
  glowTex.colorSpace = THREE.SRGBColorSpace
  return glowTex
}

export function Glow({ color = '#22d3ee', size = 1, opacity = 0.6, position }: { color?: string; size?: number; opacity?: number; position?: [number, number, number] }) {
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial map={getGlowTexture()} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  )
}

/** Drifting dust of data particles. */
export function DataDust({ count = 600, radius = 18, color = '#7dd3fc', size = 0.05, speed = 0.02 }: { count?: number; radius?: number; color?: string; size?: number; speed?: number }) {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = radius * Math.cbrt(Math.random())
      const t = Math.random() * Math.PI * 2
      const p = Math.acos(2 * Math.random() - 1)
      a[i * 3] = r * Math.sin(p) * Math.cos(t)
      a[i * 3 + 1] = r * Math.cos(p) * 0.6
      a[i * 3 + 2] = r * Math.sin(p) * Math.sin(t)
    }
    return a
  }, [count, radius])
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={getGlowTexture()} color={color} size={size} sizeAttenuation transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

/** Particles that travel along a set of curves, like packets on a network. */
export function Packets({ curves, perCurve = 3, color = '#67e8f9', size = 0.09, speed = 0.18 }: { curves: THREE.Curve<THREE.Vector3>[]; perCurve?: number; color?: string; size?: number; speed?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const total = curves.length * perCurve
  const seeds = useMemo(() => Array.from({ length: total }, () => Math.random()), [total])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    const t = clock.elapsedTime * speed
    for (let i = 0; i < total; i++) {
      const c = curves[Math.floor(i / perCurve)]
      const u = (seeds[i] + t + (i % perCurve) / perCurve) % 1
      c.getPointAt(u, tmp)
      dummy.position.copy(tmp)
      const s = Math.sin(u * Math.PI)
      dummy.scale.setScalar(0.4 + s * 0.8)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, total]} frustumCulled={false}>
      <sphereGeometry args={[size, 10, 10]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </instancedMesh>
  )
}

/** Thin glowing line along a curve. */
export function CurveLine({ curve, color = '#22d3ee', opacity = 0.45, segments = 64 }: { curve: THREE.Curve<THREE.Vector3>; color?: string; opacity?: number; segments?: number }) {
  const obj = useMemo(() => {
    const geom = new THREE.BufferGeometry().setFromPoints(curve.getPoints(segments))
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })
    return new THREE.Line(geom, mat)
  }, [curve, segments, color, opacity])
  return <primitive object={obj} />
}

/** Eases the camera toward the pointer for a subtle parallax. */
export function PointerParallax({ strength = 0.6, base = [0, 0, 10] as [number, number, number], look = [0, 0, 0] as [number, number, number], enabled = true }) {
  const target = useMemo(() => new THREE.Vector3(...look), [look])
  useFrame(({ camera, pointer }, dt) => {
    const k = 1 - Math.pow(0.002, dt)
    const px = enabled ? pointer.x * strength : 0
    const py = enabled ? pointer.y * strength * 0.5 : 0
    camera.position.x += (base[0] + px - camera.position.x) * k
    camera.position.y += (base[1] + py - camera.position.y) * k
    camera.position.z += (base[2] - camera.position.z) * k
    camera.lookAt(target)
  })
  return null
}

/** Pauses rendering when the canvas is off screen. */
export const frameloopFor = (active: boolean, reduced: boolean) => (!active ? 'never' : reduced ? 'demand' : 'always') as 'never' | 'demand' | 'always'
