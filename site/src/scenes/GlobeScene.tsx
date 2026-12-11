import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { CurveLine, Glow, Packets, frameloopFor, getGlowTexture } from './common'
import type { SceneProps } from '../components/SceneFrame'
import { isLowPower } from '../lib/device'

const RADIUS = 2
const toVec = (lat: number, lon: number, r = RADIUS) => {
  const phi = ((90 - lat) * Math.PI) / 180
  const th = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th))
}

const HOME = { lat: 17.385, lon: 78.4867 } // Hyderabad
// Example cloud regions to show multi-region connectivity.
const REGIONS = [
  [19.07, 72.88], [1.35, 103.82], [50.11, 8.68], [38.9, -77.04], [35.68, 139.69], [-33.87, 151.21], [51.5, -0.12], [37.77, -122.42], [-23.55, -46.63],
] as const

/** Continents drawn as dots, sampled from a tiny procedural land mask. */
function useDots(count: number) {
  return useMemo(() => {
    const pts: number[] = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const t = golden * i
      const v = new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r)
      const lat = Math.asin(v.y) * (180 / Math.PI)
      const lon = Math.atan2(v.z, -v.x) * (180 / Math.PI) - 180
      if (isLand(lat, ((lon + 540) % 360) - 180)) pts.push(v.x * RADIUS * 1.002, v.y * RADIUS * 1.002, v.z * RADIUS * 1.002)
    }
    return new Float32Array(pts)
  }, [count])
}

// Very rough continent outlines as lat/lon ellipses. Enough for a stylised globe.
const LAND: [number, number, number, number][] = [
  [50, -100, 22, 38], [62, -110, 12, 45], [20, -100, 12, 14], [12, -84, 8, 6], [-15, -60, 22, 18], [-40, -67, 14, 8],
  [72, -40, 10, 18], [52, 15, 12, 24], [62, 60, 16, 70], [45, 90, 16, 40], [30, 105, 14, 20], [22, 79, 12, 10],
  [28, 45, 10, 14], [8, 20, 18, 22], [-20, 25, 16, 14], [-25, 134, 11, 18], [36, 138, 6, 4], [0, 115, 6, 14], [-2, 140, 5, 8], [64, 100, 10, 50],
]
function isLand(lat: number, lon: number) {
  return LAND.some(([la, lo, rl, rn]) => {
    const dl = (lat - la) / rl
    let dn = lon - lo
    dn = ((dn + 540) % 360) - 180
    dn /= rn
    return dl * dl + dn * dn < 1
  })
}

function Globe({ low, reduced }: { low: boolean; reduced: boolean }) {
  const g = useRef<THREE.Group>(null)
  const dots = useDots(low ? 5000 : 9000)
  const home = useMemo(() => toVec(HOME.lat, HOME.lon), [])
  const arcs = useMemo(
    () =>
      REGIONS.map(([la, lo]) => {
        const b = toVec(la, lo)
        const mid = home.clone().add(b).multiplyScalar(0.5)
        const lift = 1 + home.distanceTo(b) * 0.22
        mid.normalize().multiplyScalar(RADIUS * lift)
        return new THREE.QuadraticBezierCurve3(home.clone(), mid, b)
      }),
    [home],
  )
  const pin = useRef<THREE.Mesh>(null)
  useFrame(({ clock }, dt) => {
    if (g.current && !reduced) g.current.rotation.y += dt * 0.08
    if (pin.current) {
      const s = 1 + ((clock.elapsedTime * 0.8) % 1) * 2.5
      pin.current.scale.setScalar(s)
      ;(pin.current.material as THREE.MeshBasicMaterial).opacity = 1 - ((clock.elapsedTime * 0.8) % 1)
    }
  })
  const normal = home.clone().normalize()
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)
  return (
    <group ref={g} rotation={[0.35, -2.9, 0]}>
      <mesh>
        <sphereGeometry args={[RADIUS * 0.985, 64, 64]} />
        <meshStandardMaterial color="#071229" metalness={0.3} roughness={0.7} emissive="#0b1d44" emissiveIntensity={0.4} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dots, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#5eead4" size={0.028} sizeAttenuation transparent opacity={0.85} map={getGlowTexture()} depthWrite={false} />
      </points>
      {/* atmosphere */}
      <mesh scale={1.18}>
        <sphereGeometry args={[RADIUS, 48, 48]} />
        <shaderMaterial
          transparent
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`}
          fragmentShader={`varying vec3 vN; void main(){ float i=pow(.72-dot(vN,vec3(0,0,1.)),3.); gl_FragColor=vec4(.13,.6,.95,1.)*i; }`}
        />
      </mesh>
      {arcs.map((c, i) => (
        <CurveLine key={i} curve={c} color={i % 2 ? '#a855f7' : '#22d3ee'} opacity={0.7} />
      ))}
      <Packets curves={arcs} perCurve={1} size={0.035} speed={0.25} color="#e0f2fe" />
      {REGIONS.map(([la, lo], i) => (
        <Glow key={i} position={toVec(la, lo, RADIUS * 1.01).toArray() as [number, number, number]} color="#22d3ee" size={0.22} opacity={0.9} />
      ))}
      <group position={home.clone().multiplyScalar(1.01)} quaternion={q}>
        <mesh ref={pin}>
          <ringGeometry args={[0.05, 0.07, 32]} />
          <meshBasicMaterial color="#fb923c" transparent side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <Glow color="#fb923c" size={0.5} opacity={1} />
        <Html center distanceFactor={7} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-md border border-orange-300/40 bg-[#04060c]/70 px-2 py-1 font-mono text-[11px] text-orange-200" style={{ transform: 'translate(0,-26px)' }}>
            Hyderabad, India
          </div>
        </Html>
      </group>
    </group>
  )
}

export default function GlobeScene({ active, reduced }: SceneProps) {
  const low = isLowPower()
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={frameloopFor(active, false)}
      dpr={low ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 6.2], fov: 40 }}
    >
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 3, 5]} intensity={40} color="#22d3ee" />
      <pointLight position={[-5, -2, -2]} intensity={30} color="#a855f7" />
      <Globe low={low} reduced={reduced} />
      <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.5} autoRotate={false} />
    </Canvas>
  )
}
