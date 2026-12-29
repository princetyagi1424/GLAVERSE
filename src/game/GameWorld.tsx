import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import { Benches, Planters, Trees } from './WorldProps'

type Props = { onLocation: (name: string) => void; interior?: 'campus' | 'library' | 'academic' | 'cafeteria' | boolean }

function Building({ position, size, color, label, accent = '#294b5b' }: {
  position: [number, number, number]; size: [number, number, number]; color: string; label: string; accent?: string
}) {
  const floors = Math.max(2, Math.floor(size[1] / 1.55))
  const windows = Math.max(3, Math.floor(size[0] / 1.8))
  return <group position={position}>
    <RigidBody type="fixed" colliders="cuboid" position={[0, size[1] / 2, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.82} /></mesh>
    </RigidBody>
    <mesh castShadow position={[0, size[1] + 0.08, 0]}>
      <boxGeometry args={[size[0] + 0.5, 0.18, size[2] + 0.5]} />
      <meshStandardMaterial color="#26384a" roughness={0.65} />
    </mesh>
    {Array.from({ length: floors }, (_, floor) => Array.from({ length: windows }, (_, i) =>
      <group key={floor + '-' + i} position={[-size[0] / 2 + 0.9 + i * (size[0] - 1.8) / Math.max(1, windows - 1), 1.05 + floor * 1.5, size[2] / 2 + 0.018]}>
        <mesh><planeGeometry args={[0.78, 0.88]} /><meshStandardMaterial color="#79b7c9" emissive="#2e6374" emissiveIntensity={0.18} roughness={0.25} /></mesh>
        <mesh position={[0, 0, -0.015]}><planeGeometry args={[0.9, 1]} /><meshBasicMaterial color="#d7e2df" wireframe /></mesh>
      </group>
    ))}
    <mesh castShadow position={[0, 1.65, size[2] / 2 + 0.11]}><boxGeometry args={[2.2, 2.9, 0.28]} /><meshStandardMaterial color="#233b49" roughness={0.42} /></mesh>
    <mesh castShadow position={[0, 3.12, size[2] / 2 + 0.12]}><boxGeometry args={[3.8, 0.18, 0.34]} /><meshStandardMaterial color={accent} metalness={0.3} roughness={0.4} /></mesh>
    <mesh castShadow position={[0, 0.32, size[2] / 2 + 0.95]}><boxGeometry args={[4.4, 0.16, 1.8]} /><meshStandardMaterial color="#d2d0c2" roughness={0.9} /></mesh>
    {[-1.65, 1.65].map(x => <mesh key={x} castShadow position={[x, 1.65, size[2] / 2 + 0.8]}><cylinderGeometry args={[0.11, 0.13, 2.7, 10]} /><meshStandardMaterial color="#d7d6c9" roughness={0.7} /></mesh>)}
    <Html position={[0, size[1] + 1.1, size[2] / 2 + 0.25]} center distanceFactor={24} occlude>
      <div className="world-label">{label}</div>
    </Html>
  </group>
}

function Lamp({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh castShadow position={[0, 2, 0]}><cylinderGeometry args={[0.055, 0.08, 4, 8]} /><meshStandardMaterial color="#334252" metalness={0.65} /></mesh>
    <mesh position={[0, 4, 0]}><boxGeometry args={[0.65, 0.12, 0.25]} /><meshStandardMaterial color="#e8d9a5" emissive="#ffe5a5" emissiveIntensity={0.75} /></mesh>
  </group>
}

function Walkway() {
  return <>
    <mesh receiveShadow position={[0, 0.018, -3]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 128]} /><meshStandardMaterial color="#c4c3b4" roughness={0.95} /></mesh>
    <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[118, 6]} /><meshStandardMaterial color="#c4c3b4" roughness={0.95} /></mesh>
    <mesh receiveShadow position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 150]} /><meshStandardMaterial color="#414b52" roughness={0.95} /></mesh>
    <mesh receiveShadow position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[150, 10]} /><meshStandardMaterial color="#414b52" roughness={0.95} /></mesh>
    {Array.from({ length: 20 }, (_, i) => <mesh key={i} position={[0, 0.04, -70 + i * 7.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.18, 3.1]} /><meshBasicMaterial color="#e6e3d5" /></mesh>)}
  </>
}


function AcademicBuilding() {
  const wall = '#d7d1c2'
  return <group position={[-20, 0, -27]}>
    <RigidBody type="fixed" colliders="cuboid" position={[0, 5.5, -7]}>
      <mesh castShadow receiveShadow><boxGeometry args={[20, 11, 0.5]} /><meshStandardMaterial color="#c7bba5" roughness={0.84} /></mesh>
    </RigidBody>
    <RigidBody type="fixed" colliders="cuboid" position={[-9.75, 5.5, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={[0.5, 11, 14]} /><meshStandardMaterial color="#c7bba5" roughness={0.84} /></mesh>
    </RigidBody>
    <RigidBody type="fixed" colliders="cuboid" position={[9.75, 5.5, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={[0.5, 11, 14]} /><meshStandardMaterial color="#c7bba5" roughness={0.84} /></mesh>
    </RigidBody>
    {[-6.5, 6.5].map(x => <RigidBody key={x} type="fixed" colliders="cuboid" position={[x, 5.5, 6.75]}>
      <mesh castShadow receiveShadow><boxGeometry args={[7, 11, 0.5]} /><meshStandardMaterial color="#c7bba5" roughness={0.84} /></mesh>
    </RigidBody>)}
    <RigidBody type="fixed" colliders="cuboid" position={[0, 10.7, 0]}>
      <mesh><boxGeometry args={[20, 0.3, 14]} /><meshStandardMaterial color="#26384a" /></mesh>
    </RigidBody>
    <mesh position={[0, 11.08, 0]}><boxGeometry args={[20.5, 0.18, 14.5]} /><meshStandardMaterial color="#26384a" /></mesh>
    <mesh castShadow position={[0, 1.65, 7.12]}><boxGeometry args={[3.6, 3.1, 0.22]} /><meshStandardMaterial color="#233b49" /></mesh>
    <mesh castShadow position={[0, 3.25, 7.2]}><boxGeometry args={[4.8, 0.2, 0.35]} /><meshStandardMaterial color="#365e6b" metalness={0.25} /></mesh>
    <mesh castShadow position={[0, 0.3, 8.1]}><boxGeometry args={[5.4, 0.16, 1.8]} /><meshStandardMaterial color="#d2d0c2" /></mesh>
    {[-2.15, 2.15].map(x => <mesh key={x} castShadow position={[x, 1.6, 7.9]}><cylinderGeometry args={[0.12, 0.14, 2.8, 10]} /><meshStandardMaterial color="#d7d6c9" /></mesh>)}
    <Html position={[0, 12.1, 7.1]} center distanceFactor={24}><div className="world-label">ACADEMIC BLOCK · MAIN ENTRANCE</div></Html>
  </group>
}

function AcademicInterior() {
  const rows = [-1.2, -3.8, -6.4]
  return <>
    <RigidBody type="fixed" colliders="cuboid" position={[0, -0.3, 0]}>
      <mesh receiveShadow><boxGeometry args={[20, 0.6, 18]} /><meshStandardMaterial color="#a7a393" roughness={0.94} /></mesh>
    </RigidBody>
    {[
      { p: [-10, 2.7, 0] as [number,number,number], s: [0.5, 5.4, 18] as [number,number,number] },
      { p: [10, 2.7, 0] as [number,number,number], s: [0.5, 5.4, 18] as [number,number,number] },
      { p: [0, 2.7, -9] as [number,number,number], s: [20, 5.4, 0.5] as [number,number,number] },
      { p: [-6.5, 2.7, 9] as [number,number,number], s: [7, 5.4, 0.5] as [number,number,number] },
      { p: [6.5, 2.7, 9] as [number,number,number], s: [7, 5.4, 0.5] as [number,number,number] }
    ].map((item, i) => <RigidBody key={i} type="fixed" colliders="cuboid" position={item.p}>
      <mesh castShadow receiveShadow><boxGeometry args={item.s} /><meshStandardMaterial color={wallColor(i)} roughness={0.9} /></mesh>
    </RigidBody>)}
    <mesh position={[0, 5.35, 0]}><boxGeometry args={[19.5, 0.2, 17.5]} /><meshStandardMaterial color="#344b55" /></mesh>
    <mesh position={[0, 2.2, -8.68]}><boxGeometry args={[7.4, 1.5, 0.12]} /><meshStandardMaterial color="#234d5b" roughness={0.7} /></mesh>
    <mesh position={[0, 2.2, -8.58]}><boxGeometry args={[6.7, 1.05, 0.03]} /><meshStandardMaterial color="#263b48" emissive="#102b35" emissiveIntensity={0.15} /></mesh>
    <mesh position={[0, 3.15, -8.55]}><boxGeometry args={[3.5, 0.08, 0.08]} /><meshStandardMaterial color="#a1e1d2" emissive="#4c9b88" emissiveIntensity={0.4} /></mesh>
    {rows.map((z, row) => Array.from({ length: 4 }, (_, col) => {
      const x = -5.7 + col * 3.8
      return <group key={row + '-' + col} position={[x, 0, z]}>
        <RigidBody type="fixed" colliders="cuboid" position={[0, 0.82, 0]}>
          <mesh castShadow receiveShadow><boxGeometry args={[1.7, 0.14, 0.85]} /><meshStandardMaterial color="#9a7958" roughness={0.76} /></mesh>
        </RigidBody>
        {[-0.65, 0.65].map(dx => <mesh key={dx} position={[dx, 0.4, 0]}><boxGeometry args={[0.09, 0.8, 0.72]} /><meshStandardMaterial color="#42535a" metalness={0.25} /></mesh>)}
        <mesh position={[0, 0.93, -0.2]}><boxGeometry args={[0.48, 0.035, 0.3]} /><meshStandardMaterial color="#d7e5df" roughness={0.5} /></mesh>
      </group>
    })) }
    <Html position={[0, 3.8, -8.3]} center><div className="world-label">CLASSROOM 101 · SMART BOARD</div></Html>
    <Html position={[0, 2.15, -1.8]} center distanceFactor={18}><div className="world-label academic-world-label">ATTEND CLASS · INTERACT NEAR THE DESKS</div></Html>
    <Html position={[0, 2.7, 7.7]} center><div className="world-label">CAMPUS EXIT</div></Html>
    <ambientLight intensity={0.85} />
    <pointLight position={[0, 4.5, -2]} intensity={28} distance={18} color="#f4e8d0" />
    <pointLight position={[-7, 3.8, 4]} intensity={10} distance={10} color="#c7e9ff" />
    <pointLight position={[7, 3.8, 4]} intensity={10} distance={10} color="#c7e9ff" />
  </>
}

function wallColor(index: number) { return index % 2 ? '#d7d1c2' : '#d1cbbd' }


function CafeteriaBuilding() {
  return <group position={[-21, 0, 27]}>
    <RigidBody type="fixed" colliders="cuboid" position={[0, 3.5, -6]}>
      <mesh castShadow receiveShadow><boxGeometry args={[15, 7, 0.5]} /><meshStandardMaterial color="#c6a98c" roughness={0.84} /></mesh>
    </RigidBody>
    <RigidBody type="fixed" colliders="cuboid" position={[-7.25, 3.5, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={[0.5, 7, 12]} /><meshStandardMaterial color="#c6a98c" roughness={0.84} /></mesh>
    </RigidBody>
    <RigidBody type="fixed" colliders="cuboid" position={[7.25, 3.5, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={[0.5, 7, 12]} /><meshStandardMaterial color="#c6a98c" roughness={0.84} /></mesh>
    </RigidBody>
    {[-4.6, 4.6].map(x => <RigidBody key={x} type="fixed" colliders="cuboid" position={[x, 3.5, 5.75]}>
      <mesh castShadow receiveShadow><boxGeometry args={[5.8, 7, 0.5]} /><meshStandardMaterial color="#c6a98c" roughness={0.84} /></mesh>
    </RigidBody>)}
    <mesh castShadow position={[0, 7.08, 0]}><boxGeometry args={[15.5, 0.18, 12.5]} /><meshStandardMaterial color="#694b3b" roughness={0.72} /></mesh>
    <mesh castShadow position={[0, 1.45, 6.12]}><boxGeometry args={[3.2, 2.7, 0.2]} /><meshStandardMaterial color="#654633" /></mesh>
    <mesh castShadow position={[0, 2.95, 6.2]}><boxGeometry args={[4.5, 0.18, 0.34]} /><meshStandardMaterial color="#8b6546" metalness={0.2} /></mesh>
    <mesh castShadow position={[0, 0.28, 7.15]}><boxGeometry args={[5, 0.16, 1.8]} /><meshStandardMaterial color="#d2d0c2" /></mesh>
    <Html position={[0, 8.1, 6.2]} center distanceFactor={24}><div className="world-label">CAMPUS CAFETERIA · FOOD COURT</div></Html>
  </group>
}

function CafeteriaInterior() {
  const tables = [-4.5, 0, 4.5]
  return <>
    <RigidBody type="fixed" colliders="cuboid" position={[0, -0.3, 0]}>
      <mesh receiveShadow><boxGeometry args={[20, 0.6, 18]} /><meshStandardMaterial color="#b4a58e" roughness={0.92} /></mesh>
    </RigidBody>
    {[
      { p: [-10, 2.7, 0] as [number,number,number], s: [0.5, 5.4, 18] as [number,number,number] },
      { p: [10, 2.7, 0] as [number,number,number], s: [0.5, 5.4, 18] as [number,number,number] },
      { p: [0, 2.7, -9] as [number,number,number], s: [20, 5.4, 0.5] as [number,number,number] },
      { p: [-6.5, 2.7, 9] as [number,number,number], s: [7, 5.4, 0.5] as [number,number,number] },
      { p: [6.5, 2.7, 9] as [number,number,number], s: [7, 5.4, 0.5] as [number,number,number] }
    ].map((wall, i) => <RigidBody key={i} type="fixed" colliders="cuboid" position={wall.p}>
      <mesh castShadow receiveShadow><boxGeometry args={wall.s} /><meshStandardMaterial color="#e0d5c2" roughness={0.9} /></mesh>
    </RigidBody>)}
    <mesh position={[0, 5.35, 0]}><boxGeometry args={[19.5, 0.2, 17.5]} /><meshStandardMaterial color="#493d35" /></mesh>
    <RigidBody type="fixed" colliders="cuboid" position={[0, 0.85, -5.5]}>
      <mesh castShadow receiveShadow><boxGeometry args={[10.5, 1.7, 2]} /><meshStandardMaterial color="#76523c" roughness={0.78} /></mesh>
    </RigidBody>
    <mesh position={[0, 1.78, -5.5]}><boxGeometry args={[10.8, 0.16, 2.2]} /><meshStandardMaterial color="#d2b18a" roughness={0.5} /></mesh>
    <mesh position={[0, 3.05, -6.8]}><boxGeometry args={[7.8, 1.25, 0.12]} /><meshStandardMaterial color="#244c57" /></mesh>
    <Html position={[0, 3.8, -6.7]} center><div className="world-label">MENU · ORDER & COLLECT</div></Html>
    {[-2.4, 0, 2.4].map((x, i) => <group key={i} position={[x, 1.82, -4.15]}>
      <mesh castShadow><cylinderGeometry args={[0.42, 0.36, 0.1, 18]} /><meshStandardMaterial color="#e6e0d2" roughness={0.42} /></mesh>
      <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.27, 0.27, 0.1, 16]} /><meshStandardMaterial color={i === 0 ? '#d48c4f' : i === 1 ? '#8aaf69' : '#c78d57'} roughness={0.8} /></mesh>
      <mesh position={[0.28, 0.2, 0.04]}><cylinderGeometry args={[0.1, 0.1, 0.28, 12]} /><meshStandardMaterial color="#e9eee7" roughness={0.3} /></mesh>
    </group>)}
    <Html position={[-3.1, 3.1, -6.68]} center><div className="world-label">THALI · SNACKS · DRINKS</div></Html>
    {tables.map((x, i) => <group key={i} position={[x, 0, 1.2]}>
      <RigidBody type="fixed" colliders="cuboid" position={[0, 0.95, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[2.3, 0.16, 1.5]} /><meshStandardMaterial color={i % 2 ? "#76523c" : "#916c4c"} roughness={0.75} /></mesh>
      </RigidBody>
      {[-0.8, 0.8].map(dx => <mesh key={dx} position={[dx, 0.48, 0]}><boxGeometry args={[0.12, 0.9, 1.25]} /><meshStandardMaterial color="#42535a" metalness={0.2} /></mesh>)}
      <mesh position={[0, 1.06, 0]}><cylinderGeometry args={[0.18, 0.18, 0.08, 12]} /><meshStandardMaterial color="#d9e5d9" /></mesh>
    </group>)}
    <Html position={[0, 2.2, -4.5]} center distanceFactor={18}><div className="world-label academic-world-label">DAILY MEAL · +1 CAMPUS TOKEN</div></Html>
    <Html position={[0, 2.7, 7.7]} center><div className="world-label">CAMPUS EXIT</div></Html>
    <ambientLight intensity={0.9} />
    <pointLight position={[0, 4.6, -3]} intensity={30} distance={18} color="#ffe1bd" />
    <pointLight position={[-7, 3.5, 4]} intensity={12} distance={10} color="#ffe4c4" />
    <pointLight position={[7, 3.5, 4]} intensity={12} distance={10} color="#ffe4c4" />
  </>
}

function LibraryInterior() {
  const shelves = Array.from({ length: 6 }, (_, i) => -6.5 + i * 2.6)
  return <>
    <RigidBody type="fixed" colliders="cuboid" position={[0, -0.3, 0]}>
      <mesh receiveShadow><boxGeometry args={[22, 0.6, 18]} /><meshStandardMaterial color="#9a9b8e" roughness={0.95} /></mesh>
    </RigidBody>
    {[
      { p: [-11, 2.7, 0] as [number,number,number], s: [0.5, 5.4, 18] as [number,number,number] },
      { p: [11, 2.7, 0] as [number,number,number], s: [0.5, 5.4, 18] as [number,number,number] },
      { p: [0, 2.7, -9] as [number,number,number], s: [22, 5.4, 0.5] as [number,number,number] },
      { p: [-7, 2.7, 9] as [number,number,number], s: [8, 5.4, 0.5] as [number,number,number] },
      { p: [7, 2.7, 9] as [number,number,number], s: [8, 5.4, 0.5] as [number,number,number] },
    ].map((wall, i) => <RigidBody key={i} type="fixed" colliders="cuboid" position={wall.p}>
      <mesh castShadow receiveShadow><boxGeometry args={wall.s} /><meshStandardMaterial color="#d6d0bf" roughness={0.9} /></mesh>
    </RigidBody>)}
    <mesh position={[0, 5.35, 0]}><boxGeometry args={[21.5, 0.2, 17.5]} /><meshStandardMaterial color="#344b55" roughness={0.8} /></mesh>
    <mesh position={[0, 0.04, 5.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.4, 3.8]} /><meshStandardMaterial color="#b8c7bb" roughness={0.9} /></mesh>
    {shelves.map((x, i) => <group key={i} position={[x, 0, -2.2]}>
      <RigidBody type="fixed" colliders="cuboid" position={[0, 1.35, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[1.35, 2.7, 0.62]} /><meshStandardMaterial color={i % 2 ? "#765b45" : "#88684b"} roughness={0.82} /></mesh>
      </RigidBody>
      {[0.55, 1.2, 1.85, 2.5].map((y, j) => <mesh key={j} position={[0, y, 0.34]}><boxGeometry args={[1.25, 0.055, 0.08]} /><meshStandardMaterial color="#d4b98a" /></mesh>)}
    </group>)}
    {[-5, 0, 5].map((x, i) => <group key={i} position={[x, 0, 3]}>
      <RigidBody type="fixed" colliders="cuboid" position={[0, 0.9, 0]}>
        <mesh castShadow><boxGeometry args={[3.2, 0.18, 1.2]} /><meshStandardMaterial color="#987957" roughness={0.75} /></mesh>
      </RigidBody>
      {[-1.2, 1.2].map(side => <mesh key={side} position={[side, 0.43, 0]}><boxGeometry args={[0.12, 0.86, 0.9]} /><meshStandardMaterial color="#344650" metalness={0.3} /></mesh>)}
    </group>)}
    <mesh position={[0, 4.8, 0]}><boxGeometry args={[3.8, 0.08, 0.08]} /><meshStandardMaterial color="#a2dfd0" emissive="#4c9b88" emissiveIntensity={0.45} /></mesh>
    <Html position={[0, 4.2, -8.65]} center><div className="world-label">CENTRAL LIBRARY · READING HALL</div></Html>
    <Html position={[0, 2.15, 2.25]} center distanceFactor={18}><div className="world-label study-world-label">STUDY SPRINT · 20 SEC</div></Html>
    <Html position={[0, 2.7, 7.7]} center><div className="world-label">CAMPUS EXIT</div></Html>
    <ambientLight intensity={0.9} />
    <pointLight position={[0, 4.7, 0]} intensity={35} distance={18} color="#f4e5c5" />
    <pointLight position={[-7, 3.8, -4]} intensity={14} distance={12} color="#c7e9ff" />
    <pointLight position={[7, 3.8, -4]} intensity={14} distance={12} color="#c7e9ff" />
  </>
}

export function GameWorld({ onLocation, interior = false }: Props) {
  if (interior === 'cafeteria') return <CafeteriaInterior />
  if (interior === 'academic') return <AcademicInterior />
  if (interior === 'library' || interior === true) return <LibraryInterior />
  const lamps = useMemo(() => Array.from({ length: 16 }, (_, i) => [-28 + i * 3.7, 0, 8] as [number, number, number]), [])
  return <>
    <RigidBody type="fixed" colliders="cuboid">
      <mesh receiveShadow position={[0, -0.35, 0]}><boxGeometry args={[180, 0.7, 180]} /><meshStandardMaterial color="#7f9e76" roughness={1} /></mesh>
    </RigidBody>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><planeGeometry args={[180, 180]} /><meshStandardMaterial color="#86a77a" roughness={1} /></mesh>
    <Walkway />
    <AcademicBuilding />
    <Building position={[21, 0, -29]} size={[18, 9, 13]} color="#c9d0d0" label="CENTRAL LIBRARY" accent="#315a69" />
    <CafeteriaBuilding />
    <Building position={[22, 0, 28]} size={[20, 12, 14]} color="#b9c6cb" label="AUDITORIUM" accent="#3a5968" />
    <group position={[0, 0, -4]}>
      <mesh receiveShadow position={[0, 0.06, 0]}><cylinderGeometry args={[10, 10, 0.12, 48]} /><meshStandardMaterial color="#c8c8b9" roughness={0.95} /></mesh>
      <mesh position={[0, 0.14, 0]}><cylinderGeometry args={[3.5, 3.5, 0.22, 32]} /><meshStandardMaterial color="#4b9b91" roughness={0.5} /></mesh>
      <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.18, 0.18, 2.3, 12]} /><meshStandardMaterial color="#e7e2d2" metalness={0.2} /></mesh>
      <mesh position={[0, 2.55, 0]}><sphereGeometry args={[0.55, 16, 12]} /><meshStandardMaterial color="#a6d9ca" roughness={0.3} /></mesh>
    </group>
    <Trees />
    <Benches />
    <Planters />
    {lamps.map((position, index) => <Lamp key={index} position={position} />)}
    <mesh position={[0, 0.08, 16]}><boxGeometry args={[14, 0.16, 0.3]} /><meshStandardMaterial color="#e8e2cf" /></mesh>
    <mesh position={[0, 0.09, 18]}><boxGeometry args={[14, 0.16, 0.3]} /><meshStandardMaterial color="#e8e2cf" /></mesh>
    <group position={[0, 0, 11]} onClick={() => onLocation('Central Plaza')}>
      <mesh><boxGeometry args={[0.1, 0.1, 0.1]} /><meshBasicMaterial transparent opacity={0} /></mesh>
    </group>
  </>
}