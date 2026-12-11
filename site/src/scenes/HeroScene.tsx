import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CurveLine, DataDust, Glow, Packets, PointerParallax, frameloopFor, getGlowTexture } from './common'
import { isLowPower } from '../lib/device'
import type { SceneProps } from '../components/SceneFrame'

const CYAN = '#22d3ee'
const BLUE = '#3b82f6'
const VIOLET = '#a855f7'
const EMBER = '#fb923c'

/** Infinite-looking neon grid floor with a travelling scan line. */
function GridFloor() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(CYAN) }, uColor2: { value: new THREE.Color(VIOLET) } },
        vertexShader: `varying vec2 vUv; varying vec3 vPos; void main(){ vUv=uv; vPos=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.); }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uColor; uniform vec3 uColor2; varying vec3 vPos;
          float grid(vec2 p, float s){ vec2 g=abs(fract(p/s-.5)-.5)/fwidth(p/s); return 1.-min(min(g.x,g.y),1.); }
          void main(){
            float d=length(vPos.xz);
            float fade=smoothstep(26.,4.,d);
            float g=grid(vPos.xz,1.)*.35+grid(vPos.xz,5.)*.6;
            float scan=smoothstep(.6,0.,abs(fract(d*.08-uTime*.12)-.5)*8.)*.5;
            vec3 col=mix(uColor,uColor2,smoothstep(0.,22.,d));
            gl_FragColor=vec4(col,(g*.55+scan*g*1.6+scan*.04)*fade);
          }`,
      }),
    [],
  )
  useFrame((_, dt) => (mat.uniforms.uTime.value += dt))
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-2.2} material={mat}>
      <planeGeometry args={[60, 60, 1, 1]} />
    </mesh>
  )
}

/** A Kubernetes cluster: hexagonal platform, helm-wheel emblem, container pods. */
function Cluster({ position, color, pods = 6, phase = 0, scale = 1 }: { position: [number, number, number]; color: string; pods?: number; phase?: number; scale?: number }) {
  const group = useRef<THREE.Group>(null)
  const wheel = useRef<THREE.Group>(null)
  const podRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.CylinderGeometry(1.5, 1.5, 0.18, 6)), [])
  const podPos = useMemo(
    () =>
      Array.from({ length: pods }, (_, i) => {
        const a = (i / pods) * Math.PI * 2 + 0.3
        const r = i % 2 ? 0.95 : 0.6
        return [Math.cos(a) * r, Math.sin(a) * r] as [number, number]
      }),
    [pods],
  )
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    if (group.current) group.current.position.y = position[1] + Math.sin(t * 0.7) * 0.15
    if (wheel.current) wheel.current.rotation.z = t * 0.5
    const m = podRef.current
    if (m) {
      podPos.forEach(([x, z], i) => {
        const bob = Math.max(0, Math.sin(t * 1.6 + i * 1.3)) * 0.18
        dummy.position.set(x, 0.3 + bob, z)
        dummy.rotation.y = t * 0.2 + i
        dummy.updateMatrix()
        m.setMatrixAt(i, dummy.matrix)
      })
      m.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <group ref={group} position={position} scale={scale}>
      {/* fake soft shadow on the grid */}
      <mesh position={[0, -2.15 - position[1], 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial map={getGlowTexture()} color="#000" transparent opacity={0.6} depthWrite={false} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[1.5, 1.5, 0.18, 6]} />
        <meshStandardMaterial color="#0b1630" metalness={0.7} roughness={0.25} emissive={color} emissiveIntensity={0.08} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={color} transparent opacity={0.95} toneMapped={false} />
      </lineSegments>
      <instancedMesh ref={podRef} args={[undefined, undefined, pods]}>
        <boxGeometry args={[0.32, 0.32, 0.32]} />
        <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={0.55} metalness={0.4} roughness={0.3} />
      </instancedMesh>
      {/* helm wheel floating above the cluster */}
      <group position={[0, 1.25, 0]}>
        <group ref={wheel}>
          <mesh>
            <torusGeometry args={[0.42, 0.035, 10, 7]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} rotation-z={(i / 7) * Math.PI * 2}>
              <boxGeometry args={[0.03, 0.8, 0.03]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} toneMapped={false} />
            </mesh>
          ))}
          <mesh>
            <circleGeometry args={[0.13, 7]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        </group>
        <Glow color={color} size={2.2} opacity={0.35} />
      </group>
      <Glow color={color} size={4.5} opacity={0.12} position={[0, 0.1, 0]} />
    </group>
  )
}

/** A small server rack with blinking status LEDs. */
function ServerNode({ position, phase = 0 }: { position: [number, number, number]; phase?: number }) {
  const leds = useRef<THREE.Group>(null)
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    if (ref.current) ref.current.position.y = position[1] + Math.sin(t * 0.9) * 0.1
    leds.current?.children.forEach((c, i) => {
      const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial
      m.opacity = 0.35 + 0.65 * (Math.sin(t * 4 + i * 2.1) > 0.2 ? 1 : 0)
    })
  })
  return (
    <group ref={ref} position={position}>
      <mesh>
        <boxGeometry args={[0.55, 0.9, 0.45]} />
        <meshStandardMaterial color="#0d1730" metalness={0.8} roughness={0.3} />
      </mesh>
      <group ref={leds}>
        {[0.28, 0.08, -0.12, -0.32].map((y, i) => (
          <mesh key={i} position={[0, y, 0.228]}>
            <planeGeometry args={[0.38, 0.05]} />
            <meshBasicMaterial color={i === 3 ? EMBER : i % 2 ? CYAN : '#34d399'} transparent toneMapped={false} />
          </mesh>
        ))}
      </group>
      <Glow color={CYAN} size={1.4} opacity={0.15} />
    </group>
  )
}

/** Rotating wireframe tech solid. */
function TechSolid({ position, color, kind, speed = 0.3 }: { position: [number, number, number]; color: string; kind: 'ico' | 'oct' | 'tor'; speed?: number }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.rotation.x += dt * speed
    ref.current.rotation.y += dt * speed * 1.3
  })
  return (
    <mesh ref={ref} position={position}>
      {kind === 'ico' && <icosahedronGeometry args={[0.45, 0]} />}
      {kind === 'oct' && <octahedronGeometry args={[0.4, 0]} />}
      {kind === 'tor' && <torusKnotGeometry args={[0.28, 0.07, 64, 8]} />}
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} wireframe toneMapped={false} />
    </mesh>
  )
}

function World({ low, reduced }: { low: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null)
  const clusters: { p: [number, number, number]; c: string }[] = [
    { p: [0.6, 0.3, 0], c: CYAN },
    { p: [4.4, 0.9, -2.6], c: VIOLET },
    { p: [-2.6, 1.2, -3.4], c: BLUE },
  ]
  const servers: [number, number, number][] = [
    [3.2, -0.6, 2.2],
    [-2.4, -0.4, 1.6],
    [6.6, 0.2, 0.4],
    [-5.2, 0.6, -1],
    [1.8, 2.6, -5.2],
  ]
  const curves = useMemo(() => {
    const pts = [...clusters.map((c) => c.p), ...servers]
    const links: [number, number][] = [
      [0, 1], [0, 2], [1, 2], [0, 3], [0, 4], [1, 5], [2, 6], [1, 7], [2, 7], [3, 5],
    ]
    return links.map(([a, b]) => {
      const A = new THREE.Vector3(...pts[a])
      const B = new THREE.Vector3(...pts[b])
      const mid = A.clone().lerp(B, 0.5)
      mid.y += 1.2 + A.distanceTo(B) * 0.12
      return new THREE.QuadraticBezierCurve3(A, mid, B)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useFrame(({ clock }) => {
    if (root.current && !reduced) root.current.rotation.y = Math.sin(clock.elapsedTime * 0.08) * 0.12
  })
  return (
    <group ref={root}>
      <GridFloor />
      {clusters.map((c, i) => (
        <Cluster key={i} position={c.p} color={c.c} phase={i * 2} pods={i === 0 ? 7 : 5} scale={i === 0 ? 1.15 : 0.9} />
      ))}
      {servers.map((p, i) => (
        <ServerNode key={i} position={p} phase={i} />
      ))}
      {curves.map((c, i) => (
        <CurveLine key={i} curve={c} color={i % 3 === 0 ? VIOLET : CYAN} opacity={0.35} />
      ))}
      <Packets curves={curves} perCurve={low ? 2 : 3} />
      <TechSolid position={[-4.4, 2.6, 0.6]} color={VIOLET} kind="ico" />
      <TechSolid position={[5.6, 2.8, -1.2]} color={CYAN} kind="oct" speed={0.45} />
      <TechSolid position={[-1, 3.4, -6]} color={EMBER} kind="tor" speed={0.25} />
      <DataDust count={low ? 260 : 700} radius={20} size={0.07} />
    </group>
  )
}

export default function HeroScene({ active, reduced }: SceneProps) {
  const low = isLowPower()
  // layout follows screen width; low power only lowers quality
  const wide = typeof window !== 'undefined' && window.innerWidth >= 1024
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={frameloopFor(active, reduced)}
      dpr={low ? [1, 1.5] : [1, 2]}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 2.2, 11], fov: 42 }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <fog attach="fog" args={['#04060c', 12, 30]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[0, 5, 4]} intensity={60} color={CYAN} distance={22} />
      <pointLight position={[-6, 3, -4]} intensity={40} color={VIOLET} distance={20} />
      <pointLight position={[6, -1, 3]} intensity={18} color={EMBER} distance={14} />
      <PointerParallax base={[wide ? -1.6 : 1.2, 2.4, wide ? 11 : 14]} look={[wide ? -0.4 : 1, 0.6, -1]} strength={reduced ? 0 : 1.2} />
      {/* on wide screens the scene sits to the right of the headline */}
      <group position={[wide ? 3.0 : 0, 0, 0]}>
        <World low={low} reduced={reduced} />
      </group>
    </Canvas>
  )
}
