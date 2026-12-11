import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DataDust, Glow, PointerParallax, frameloopFor } from './common'
import type { SceneProps } from '../components/SceneFrame'
import { isLowPower } from '../lib/device'

const LED = ['#22d3ee', '#34d399', '#3b82f6', '#a855f7', '#fb923c']

function Rack({ position, units = 8, height = 3.2, phase = 0 }: { position: [number, number, number]; units?: number; height?: number; phase?: number }) {
  const ledRef = useRef<THREE.InstancedMesh>(null)
  const count = units * 3
  const colors = useMemo(() => Array.from({ length: count }, (_, i) => new THREE.Color(LED[(i * 7 + phase) % LED.length])), [count, phase])
  const seeds = useMemo(() => Array.from({ length: count }, () => Math.random() * 10), [count])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const off = useMemo(() => new THREE.Color('#0a1428'), [])
  const unitH = (height - 0.3) / units
  useFrame(({ clock }) => {
    const m = ledRef.current
    if (!m) return
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const u = Math.floor(i / 3)
      const k = i % 3
      dummy.position.set(-0.42 + k * 0.12, height / 2 - 0.25 - u * unitH, 0.46)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      const on = Math.sin(t * (2 + (seeds[i] % 3)) + seeds[i]) > -0.2
      m.setColorAt(i, on ? colors[i] : off)
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[1.2, height, 0.9]} />
        <meshStandardMaterial color="#0a1226" metalness={0.85} roughness={0.28} />
      </mesh>
      {Array.from({ length: units }, (_, u) => (
        <mesh key={u} position={[0, height / 2 - 0.25 - u * unitH, 0.451]}>
          <planeGeometry args={[1.05, unitH * 0.78]} />
          <meshStandardMaterial color="#111d38" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <instancedMesh ref={ledRef} args={[undefined, undefined, count]}>
        <planeGeometry args={[0.07, 0.05]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(1.2, height, 0.9)]} />
        <lineBasicMaterial color="#22d3ee" transparent opacity={0.5} />
      </lineSegments>
    </group>
  )
}

function Holo() {
  const a = useRef<THREE.Mesh>(null)
  const b = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (a.current) a.current.rotation.z += dt * 0.4
    if (b.current) b.current.rotation.z -= dt * 0.25
  })
  return (
    <group position={[0, -1.75, 0.2]} rotation-x={-Math.PI / 2}>
      <mesh ref={a}>
        <ringGeometry args={[2.1, 2.14, 96, 1, 0, Math.PI * 1.5]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.7} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh ref={b}>
        <ringGeometry args={[2.5, 2.52, 96, 1, 0, Math.PI]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.6} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[2.9, 64]} />
        <meshBasicMaterial color="#0b2a44" transparent opacity={0.35} />
      </mesh>
    </group>
  )
}

/** Vertical light streams rising from the racks. */
function Streams() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const n = 26
  const seeds = useMemo(() => Array.from({ length: n }, () => [Math.random() * 4 - 2, Math.random() * 1.4 - 0.7, Math.random()] as const), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    seeds.forEach(([x, z, s], i) => {
      const y = ((clock.elapsedTime * 0.5 + s) % 1) * 5 - 1.8
      dummy.position.set(x, y, z)
      dummy.scale.set(1, 1 - Math.abs(y) / 4, 1)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <boxGeometry args={[0.015, 0.5, 0.015]} />
      <meshBasicMaterial color="#67e8f9" transparent opacity={0.7} toneMapped={false} />
    </instancedMesh>
  )
}

function Stack({ reduced }: { reduced: boolean }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!g.current) return
    const t = clock.elapsedTime
    g.current.rotation.y = reduced ? -0.5 : -0.5 + Math.sin(t * 0.25) * 0.35
    g.current.position.y = reduced ? 0 : Math.sin(t * 0.8) * 0.08
  })
  return (
    <group ref={g}>
      <Rack position={[-1.35, -0.15, -0.3]} units={7} height={2.9} phase={1} />
      <Rack position={[0, 0, 0.2]} units={9} height={3.3} phase={0} />
      <Rack position={[1.35, -0.25, -0.3]} units={6} height={2.7} phase={2} />
      <Holo />
      <Streams />
      <Glow color="#22d3ee" size={6} opacity={0.12} position={[0, 0, -1]} />
    </group>
  )
}

export default function RackScene({ active, reduced }: SceneProps) {
  const low = isLowPower()
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={frameloopFor(active, reduced)}
      dpr={low ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 1.4, 7.4], fov: 40 }}
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 4, 4]} intensity={40} color="#22d3ee" />
      <pointLight position={[-4, 1, 2]} intensity={30} color="#a855f7" />
      <directionalLight position={[2, 6, 5]} intensity={0.8} />
      <PointerParallax base={[0, 1.2, 7.4]} look={[0, -0.1, 0]} strength={reduced ? 0 : 0.8} />
      <Stack reduced={reduced} />
      <DataDust count={low ? 120 : 260} radius={7} size={0.05} />
    </Canvas>
  )
}
