import { Html } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'

/**
 * GD Subway — PROVISIONAL blockout.
 * Evidence: official GLA infrastructure photos gd-subway.webp through gd-subway04.webp.
 * Those frames show a covered retail concourse: polished reddish tile, shopfronts
 * (GD SUBWAY, THIKHANA, The Pizzeria Hub), menu boards, seating and a mezzanine rail.
 * They do not establish measured width, stall count, or campus coordinates.
 * Stall names visible in those photos are used; arrangement is gameplay-scale.
 */
const WORLD: [number, number, number] = [0, 0, -58]

function Stall({ x, z, face, name, color }: { x: number; z: number; face: 1 | -1; name: string; color: string }) {
  return <group position={[x, 0, z]}>
    <RigidBody type="fixed" colliders="cuboid" position={[0, 1.55, face * -0.9]}>
      <mesh castShadow receiveShadow><boxGeometry args={[4.4, 3.1, 1.4]} /><meshStandardMaterial color={color} roughness={0.72} /></mesh>
    </RigidBody>
    <mesh position={[0, 1.45, face * 0.05]}><boxGeometry args={[3.6, 2.2, 0.08]} /><meshStandardMaterial color="#1c2d38" roughness={0.25} metalness={0.35} /></mesh>
    <mesh position={[0, 2.85, face * 0.12]}><boxGeometry args={[4.2, 0.42, 0.12]} /><meshStandardMaterial color="#123a63" roughness={0.45} /></mesh>
    <Html position={[0, 2.85, face * 0.22]} center distanceFactor={16}>
      <div className="world-label">{name}</div>
    </Html>
  </group>
}

export function GDSubwayExterior() {
  return <group position={WORLD}>
    <mesh receiveShadow position={[0, 0.04, 4]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[10, 16]} /><meshStandardMaterial color="#c8c4b4" roughness={0.92} />
    </mesh>
    <RigidBody type="fixed" colliders="cuboid" position={[0, 3.4, -2]}>
      <mesh castShadow receiveShadow><boxGeometry args={[22, 6.8, 16]} /><meshStandardMaterial color="#e6e2d6" roughness={0.84} /></mesh>
    </RigidBody>
    <mesh position={[0, 1.7, 6.08]}><boxGeometry args={[6.2, 3.2, 0.12]} /><meshStandardMaterial color="#8eb8c4" roughness={0.22} metalness={0.25} /></mesh>
    <mesh castShadow position={[0, 3.45, 6.5]}><boxGeometry args={[8.4, 0.22, 1.6]} /><meshStandardMaterial color="#d9d4c6" roughness={0.7} /></mesh>
    {[-3.4, 3.4].map(x => <mesh key={x} castShadow position={[x, 1.7, 6.9]}><boxGeometry args={[0.22, 3.4, 0.22]} /><meshStandardMaterial color="#efeae0" /></mesh>)}
    <mesh position={[0, 5.15, 6.2]}><boxGeometry args={[7.2, 0.7, 0.08]} /><meshStandardMaterial color="#123a63" /></mesh>
    <Html position={[0, 5.15, 6.35]} center distanceFactor={22}>
      <div style={{ color: '#f4f7fb', background: '#123a63', padding: '6px 12px', font: '800 12px Manrope,sans-serif', letterSpacing: '.16em' }}>GD SUBWAY</div>
    </Html>
    <Html position={[0, 7.4, 0]} center distanceFactor={28}><div className="world-label">GD SUBWAY · CAMPUS HUB</div></Html>
  </group>
}

export function GDSubwayInterior() {
  return <>
    <RigidBody type="fixed" colliders="cuboid" position={[0, -0.25, 0]}>
      <mesh receiveShadow><boxGeometry args={[22, 0.5, 20]} /><meshStandardMaterial color="#8d5344" roughness={0.35} metalness={0.08} /></mesh>
    </RigidBody>
    {[
      { p: [-10.8, 2.6, 0] as [number, number, number], s: [0.4, 5.2, 20] as [number, number, number] },
      { p: [10.8, 2.6, 0] as [number, number, number], s: [0.4, 5.2, 20] as [number, number, number] },
      { p: [0, 2.6, -9.8] as [number, number, number], s: [22, 5.2, 0.4] as [number, number, number] },
      { p: [-7, 2.6, 9.8] as [number, number, number], s: [7.6, 5.2, 0.4] as [number, number, number] },
      { p: [7, 2.6, 9.8] as [number, number, number], s: [7.6, 5.2, 0.4] as [number, number, number] },
    ].map((wall, i) => <RigidBody key={i} type="fixed" colliders="cuboid" position={wall.p}>
      <mesh castShadow receiveShadow><boxGeometry args={wall.s} /><meshStandardMaterial color="#efe8dc" roughness={0.88} /></mesh>
    </RigidBody>)}
    <mesh position={[0, 5.15, 0]}><boxGeometry args={[21.4, 0.18, 19.4]} /><meshStandardMaterial color="#d8d2c4" roughness={0.8} /></mesh>
    <mesh position={[0, 3.35, 0]}><boxGeometry args={[18, 0.12, 0.12]} /><meshStandardMaterial color="#c5ccd0" metalness={0.6} /></mesh>
    <Stall x={-7.2} z={-4} face={1} name="GD SUBWAY" color="#1d4e89" />
    <Stall x={7.2} z={-4} face={-1} name="THIKHANA" color="#3d5c45" />
    <Stall x={-7.2} z={2.2} face={1} name="PIZZERIA HUB" color="#8a4030" />
    <Stall x={7.2} z={2.2} face={-1} name="FACULTY" color="#2f4d73" />
    <RigidBody type="fixed" colliders="cuboid" position={[0, 0.55, -6.2]}>
      <mesh castShadow><boxGeometry args={[6.4, 1.1, 1.3]} /><meshStandardMaterial color="#5c4636" roughness={0.7} /></mesh>
    </RigidBody>
    <Html position={[0, 1.7, -5.4]} center distanceFactor={14}><div className="world-label cafeteria-world-label">ORDER COUNTER</div></Html>
    {[-2.2, 2.2].map(x => <group key={x} position={[x, 0, 4.2]}>
      <RigidBody type="fixed" colliders="cuboid" position={[0, 0.72, 0]}>
        <mesh castShadow><boxGeometry args={[1.8, 0.12, 1.1]} /><meshStandardMaterial color="#6b4a34" roughness={0.75} /></mesh>
      </RigidBody>
      {[-0.7, 0.7].map(dx => <mesh key={dx} position={[dx, 0.34, 0]}><boxGeometry args={[0.08, 0.68, 0.9]} /><meshStandardMaterial color="#3d4a50" metalness={0.3} /></mesh>)}
    </group>)}
    <Html position={[0, 2.4, 7.6]} center><div className="world-label">CAMPUS EXIT</div></Html>
    <ambientLight intensity={0.85} />
    <pointLight position={[0, 4.4, 0]} intensity={28} distance={22} color="#fff1d6" />
    <pointLight position={[-6, 3.4, -3]} intensity={10} distance={10} color="#d7ecff" />
    <pointLight position={[6, 3.4, -3]} intensity={10} distance={10} color="#ffe0c2" />
  </>
}

export const GD_SUBWAY_WORLD = { x: 0, z: -58 }
