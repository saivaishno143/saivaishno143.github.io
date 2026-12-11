import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { CurveLine, DataDust, Glow, Packets, frameloopFor } from './common'
import { skillGroups, type Skill } from '../data/profile'
import type { SceneProps } from '../components/SceneFrame'
import { isLowPower } from '../lib/device'

export type SkillSceneProps = {
  selected: string
  onSelect: (id: string) => void
  onHoverSkill: (s: { group: string; skill: Skill } | null) => void
}

const R = 3.1
const hubPos = (i: number) => {
  const a = (i / skillGroups.length) * Math.PI * 2
  return new THREE.Vector3(Math.sin(a) * R, Math.cos(a * 2) * 0.35, Math.cos(a) * R)
}

function Core() {
  const a = useRef<THREE.Mesh>(null)
  const b = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (a.current) (a.current.rotation.y += dt * 0.3), (a.current.rotation.x += dt * 0.1)
    if (b.current) b.current.rotation.y -= dt * 0.2
  })
  return (
    <group>
      <mesh ref={a}>
        <icosahedronGeometry args={[0.75, 1]} />
        <meshStandardMaterial color="#0e1a36" metalness={0.6} roughness={0.25} flatShading emissive="#1d4ed8" emissiveIntensity={0.25} />
      </mesh>
      <mesh ref={b}>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.35} />
      </mesh>
      <Glow color="#22d3ee" size={3.5} opacity={0.35} />
      <Html center distanceFactor={9} style={{ pointerEvents: 'none' }}>
        <div className="font-mono text-[11px] tracking-[.2em] text-cyan-200/90 whitespace-nowrap" style={{ transform: 'translateY(62px)' }}>
          DEVOPS CORE
        </div>
      </Html>
    </group>
  )
}

function Hub({
  index,
  selected,
  onSelect,
  onHoverSkill,
  low,
}: { index: number; low: boolean } & SkillSceneProps) {
  const g = skillGroups[index]
  const pos = useMemo(() => hubPos(index), [index])
  const isSel = selected === g.id
  const orbit = useRef<THREE.Group>(null)
  const [hover, setHover] = useState<number | null>(null)
  const color = useMemo(() => new THREE.Color(g.color), [g.color])
  const n = g.skills.length
  const radius = n > 6 ? 1.35 : n > 1 ? 1.05 : 0
  useFrame((_, dt) => {
    if (orbit.current) orbit.current.rotation.y += dt * (isSel ? 0.12 : 0.25)
  })
  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHover(i)
    onHoverSkill({ group: g.id, skill: g.skills[i] })
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    setHover(null)
    onHoverSkill(null)
    document.body.style.cursor = ''
  }
  return (
    <group position={pos}>
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          onSelect(g.id)
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <octahedronGeometry args={[isSel ? 0.36 : 0.28, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isSel ? 1.6 : 0.7} toneMapped={false} />
      </mesh>
      <Glow color={g.color} size={isSel ? 2.6 : 1.5} opacity={isSel ? 0.5 : 0.25} />
      <Html center distanceFactor={9} style={{ pointerEvents: 'none' }}>
        <div
          className="whitespace-nowrap rounded-md px-2 py-1 font-mono text-[11px] tracking-wider transition-all duration-300"
          style={{
            transform: `translateY(-34px) scale(${isSel ? 1 : 0.85})`,
            color: isSel ? '#04060c' : g.color,
            background: isSel ? g.color : 'rgba(4,6,12,.6)',
            border: `1px solid ${g.color}66`,
            opacity: isSel ? 1 : 0.85,
          }}
        >
          {g.title.replace('Cloud Platform: ', '')}
        </div>
      </Html>
      <group ref={orbit} rotation-x={0.35}>
        {g.skills.map((s, i) => {
          const a = (i / n) * Math.PI * 2
          const p: [number, number, number] = radius ? [Math.cos(a) * radius, Math.sin(a * 3) * 0.12, Math.sin(a) * radius] : [0, 0.75, 0]
          const hot = hover === i
          return (
            <group key={s.name} position={p}>
              <mesh onPointerOver={over(i)} onPointerOut={out} scale={hot ? 1.6 : 1}>
                <sphereGeometry args={[s.core ? 0.11 : 0.08, 16, 16]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={hot ? 2.5 : isSel ? 1.3 : 0.6} toneMapped={false} />
              </mesh>
              {/* invisible larger hit target */}
              <mesh onPointerOver={over(i)} onPointerOut={out} visible={false}>
                <sphereGeometry args={[0.24, 8, 8]} />
              </mesh>
              {(isSel || hot) && !low && (
                <Html center distanceFactor={9} style={{ pointerEvents: 'none' }}>
                  <div
                    className="whitespace-nowrap rounded px-1.5 py-0.5 text-[10.5px] font-medium"
                    style={{ transform: 'translateY(-20px)', color: hot ? '#04060c' : '#dbeafe', background: hot ? g.color : 'rgba(4,6,12,.55)' }}
                  >
                    {s.name}
                  </div>
                </Html>
              )}
              {(isSel || hot) && low && hot && (
                <Html center distanceFactor={9} style={{ pointerEvents: 'none' }}>
                  <div className="whitespace-nowrap rounded px-1.5 py-0.5 text-[10.5px] font-medium" style={{ transform: 'translateY(-20px)', color: '#04060c', background: g.color }}>
                    {s.name}
                  </div>
                </Html>
              )}
            </group>
          )
        })}
      </group>
    </group>
  )
}

function Universe({ low, reduced, ...p }: SkillSceneProps & { low: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null)
  const idx = Math.max(0, skillGroups.findIndex((g) => g.id === p.selected))
  const targetY = -(idx / skillGroups.length) * Math.PI * 2
  const spokes = useMemo(
    () =>
      skillGroups.map((_, i) => {
        const B = hubPos(i)
        const mid = B.clone().multiplyScalar(0.5)
        mid.y += 0.6
        return new THREE.QuadraticBezierCurve3(new THREE.Vector3(), mid, B)
      }),
    [],
  )
  const ring = useMemo(() => {
    const pts = skillGroups.map((_, i) => hubPos(i))
    return new THREE.CatmullRomCurve3(pts, true)
  }, [])
  useFrame((_, dt) => {
    const r = root.current
    if (!r) return
    // shortest rotation toward the selected hub
    let d = targetY - r.rotation.y
    d = Math.atan2(Math.sin(d), Math.cos(d))
    r.rotation.y += d * (reduced ? 1 : 1 - Math.pow(0.04, dt))
  })
  return (
    <group ref={root}>
      <Core />
      {spokes.map((c, i) => (
        <CurveLine key={i} curve={c} color={skillGroups[i].color} opacity={skillGroups[i].id === p.selected ? 0.8 : 0.25} />
      ))}
      <CurveLine curve={ring} color="#3b82f6" opacity={0.18} segments={120} />
      <Packets curves={spokes} perCurve={2} size={0.05} speed={0.3} />
      {skillGroups.map((_, i) => (
        <Hub key={i} index={i} low={low} {...p} />
      ))}
    </group>
  )
}

export default function SkillScene({ active, reduced, ...p }: SceneProps & SkillSceneProps) {
  const low = isLowPower()
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={frameloopFor(active, false)}
      dpr={low ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 3.4, 11], fov: 40 }}
      onCreated={({ camera }) => camera.lookAt(0, -0.2, 0)}
      onPointerMissed={() => p.onHoverSkill(null)}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 4, 5]} intensity={50} color="#22d3ee" />
      <pointLight position={[-5, -2, -3]} intensity={30} color="#a855f7" />
      <Universe low={low} reduced={reduced} {...p} />
      <DataDust count={low ? 150 : 350} radius={10} size={0.045} speed={0.01} />
    </Canvas>
  )
}
