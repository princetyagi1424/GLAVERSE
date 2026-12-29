import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'

/** Open-lawn patrols east of the central path. Not multiplayer players. */
const ROUTES: { x: number; z0: number; z1: number; speed: number; color: string }[] = [
  { x: 10, z0: -8, z1: 14, speed: 1.1, color: '#2f4f73' },
  { x: 14, z0: 16, z1: -6, speed: 0.85, color: '#6b3d4a' },
  { x: -10, z0: 6, z1: 22, speed: 0.95, color: '#3d5c45' },
]

export function CampusWalkers() {
  const groups = useRef<(Group | null)[]>([])
  const phases = useMemo(() => ROUTES.map((_, i) => i * 1.7), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ROUTES.forEach((route, i) => {
      const node = groups.current[i]
      if (!node) return
      const span = route.z1 - route.z0
      const cycle = Math.abs(span) / route.speed
      const u = ((t + phases[i]) % (cycle * 2)) / cycle
      const ping = u < 1 ? u : 2 - u
      const z = route.z0 + span * ping
      node.position.set(route.x, 0, z)
      node.rotation.y = span > 0 ? (u < 1 ? 0 : Math.PI) : (u < 1 ? Math.PI : 0)
    })
  })
  return <>
    {ROUTES.map((route, i) => <group key={i} ref={el => { groups.current[i] = el }} position={[route.x, 0, route.z0]}>
      <mesh castShadow position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.28, 0.7, 4, 8]} />
        <meshStandardMaterial color={route.color} roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0, 1.55, 0]}>
        <sphereGeometry args={[0.22, 10, 8]} />
        <meshStandardMaterial color="#d6a27e" roughness={0.8} />
      </mesh>
    </group>)}
  </>
}
