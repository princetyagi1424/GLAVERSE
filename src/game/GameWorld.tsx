import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import { Benches, Planters, Trees } from './WorldProps'

type Props = { onLocation: (name: string) => void; interior?: 'campus' | 'library' | 'academic' | 'cafeteria' | 'auditorium' | boolean }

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

/**
 * Entrance-gate blockout based on the official GLA University 2026 brochure
 * cover photograph. Pillar spacing, dimensions and guardhouse geometry are
 * gameplay-scale approximations; the visible sign wording follows the source.
 */
function CampusEntranceGate() {
  const piers = [-16, -8.5, 8.5, 16]
  return <group position={[0, 0, 0]}>
    {piers.map((x, i) => <group key={x} position={[x, 0, 69]}>
      <RigidBody type="fixed" colliders="cuboid" position={[0, 3.65, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[1.35, 7.3, 1.8]} /><meshStandardMaterial color="#eeeae0" roughness={0.78} /></mesh>
      </RigidBody>
      <mesh castShadow position={[0, 0.34, 0]}><boxGeometry args={[1.7, 0.68, 2.1]} /><meshStandardMaterial color="#d0c7b6" roughness={0.86} /></mesh>
      <mesh castShadow position={[0, 7.36, 0]}><boxGeometry args={[1.75, 0.38, 2.15]} /><meshStandardMaterial color="#d9d4c8" roughness={0.72} /></mesh>
      {i === 1 || i === 2 ? <mesh position={[0, 4.4, 0.92]}><boxGeometry args={[0.9, 2.2, 0.06]} /><meshStandardMaterial color="#dce2dc" roughness={0.35} metalness={0.2} /></mesh> : null}
    </group>)}
    <RigidBody type="fixed" colliders="cuboid" position={[0, 8.25, 69]}>
      <mesh castShadow receiveShadow><boxGeometry args={[33.5, 1.15, 2.05]} /><meshStandardMaterial color="#eeeae0" roughness={0.72} /></mesh>
    </RigidBody>
    <mesh castShadow position={[0, 8.2, 70.08]}>
      <boxGeometry args={[21.5, 1.25, 0.22]} />
      <meshStandardMaterial color="#173f35" roughness={0.48} metalness={0.12} />
    </mesh>
    <Html position={[0, 8.2, 70.22]} center distanceFactor={28}>
      <div style={{ color: '#f5f0df', background: '#173f35', border: '1px solid #c5aa69', padding: '7px 16px', whiteSpace: 'nowrap', font: '700 13px Georgia,serif', letterSpacing: '.13em', textAlign: 'center', boxShadow: '0 3px 12px #10251f88' }}>
        G. L. A. UNIVERSITY<br/><span style={{ fontSize: '9px', letterSpacing: '.24em' }}>MATHURA, U.P.</span>
      </div>
    </Html>
    {[-12.8, 12.8].map((x, i) => <group key={i} position={[x, 0, 63]}>
      <RigidBody type="fixed" colliders="cuboid" position={[0, 1.45, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[4.2, 2.9, 3.6]} /><meshStandardMaterial color="#e5e2d8" roughness={0.9} /></mesh>
      </RigidBody>
      <mesh position={[0, 2.98, 0]}><boxGeometry args={[4.35, 0.16, 3.75]} /><meshStandardMaterial color="#365c59" roughness={0.65} /></mesh>
      <mesh position={[0, 1.55, 1.84]}><boxGeometry args={[2.1, 1.1, 0.04]} /><meshStandardMaterial color="#8eb6bd" roughness={0.3} /></mesh>
      <Html position={[0, 3.5, 1.9]} center distanceFactor={22}><div className="world-label">CAMPUS SECURITY</div></Html>
    </group>)}
    <mesh receiveShadow position={[0, 0.045, 79]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[13, 20]} /><meshStandardMaterial color="#c8c7bd" roughness={0.96} />
    </mesh>
    {[-2.2, 2.2].map(x => <mesh key={x} position={[x, 0.055, 77]}><boxGeometry args={[0.14, 0.025, 2.8]} /><meshBasicMaterial color="#eee9d9" /></mesh>)}
    <Html position={[0, 10.1, 69]} center distanceFactor={32}><div className="world-label">GLA UNIVERSITY · MAIN ENTRANCE</div></Html>
  </group>
}

/**
 * GLA Admin Block exterior: evidence-led visual reconstruction from the
 * official virtual-tour Admin Block photograph. The image shows a white,
 * multi-storey corner building with deep horizontal slab bands, repeated
 * rectangular windows, a darker ground-floor plinth and a paved forecourt.
 * Exact dimensions and hidden elevations are not published; scale is a
 * gameplay blockout, not a measured architectural survey.
 */
function AdminBlock() {
  const mainWindows = Array.from({ length: 11 }, (_, i) => -15 + i * 2.8)
  const returnWindows = Array.from({ length: 7 }, (_, i) => -10 + i * 3.1)
  const floors = [2.15, 5.15, 8.15, 11.15]
  const white = '#e8e7e1'
  const glass = '#9ab5bc'
  return <group position={[0, 0, 42]}>
    {/* Two intersecting wings create the photographed corner/L-shaped massing. */}
    <RigidBody type="fixed" colliders="cuboid" position={[-3, 6.6, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={[34, 13.2, 13]} /><meshStandardMaterial color={white} roughness={0.82} /></mesh>
    </RigidBody>
    <RigidBody type="fixed" colliders="cuboid" position={[11, 6.6, -7]}>
      <mesh castShadow receiveShadow><boxGeometry args={[14, 13.2, 27]} /><meshStandardMaterial color="#e5e4de" roughness={0.84} /></mesh>
    </RigidBody>
    {/* Ground-floor darker base, visible in the official corner photograph. */}
    <mesh position={[-3, 1.45, 0]}><boxGeometry args={[34.12, 2.9, 13.12]} /><meshStandardMaterial color="#777d7d" roughness={0.9} /></mesh>
    <mesh position={[11, 1.45, -7]}><boxGeometry args={[14.12, 2.9, 27.12]} /><meshStandardMaterial color="#777d7d" roughness={0.9} /></mesh>
    {/* Strong projecting floor bands and roof parapet. */}
    {floors.slice(1).map((y, i) => <group key={i}>
      <mesh castShadow position={[-3, y, 0]}><boxGeometry args={[35.1, 0.24, 14.05]} /><meshStandardMaterial color="#f5f3ed" roughness={0.76} /></mesh>
      <mesh castShadow position={[11, y, -7]}><boxGeometry args={[15.05, 0.24, 28.05]} /><meshStandardMaterial color="#f1f0e9" roughness={0.78} /></mesh>
    </group>)}
    <mesh castShadow position={[-3, 13.25, 0]}><boxGeometry args={[35.4, 0.42, 14.3]} /><meshStandardMaterial color="#f4f2eb" roughness={0.8} /></mesh>
    <mesh castShadow position={[11, 13.25, -7]}><boxGeometry args={[15.3, 0.42, 28.3]} /><meshStandardMaterial color="#f1f0e9" roughness={0.8} /></mesh>
    {/* Repeated front windows, dark reveals and pale projecting sill/header frames. */}
    {floors.map((y, floor) => <group key={floor}>
      {mainWindows.map((x, i) => <group key={i} position={[x - 3, y, 6.58]}>
        <mesh><boxGeometry args={[1.52, 1.62, 0.09]} /><meshStandardMaterial color={glass} roughness={0.28} metalness={0.12} /></mesh>
        <mesh position={[0, 0, 0.065]}><boxGeometry args={[1.62, 1.74, 0.045]} /><meshBasicMaterial color="#f8f7f0" wireframe /></mesh>
        <mesh position={[0, 0, 0.09]}><boxGeometry args={[0.055, 1.62, 0.035]} /><meshStandardMaterial color="#d8d9d4" /></mesh>
      </group>)}
      {returnWindows.map((z, i) => <group key={i} position={[18.08, y, z - 7]}>
        <mesh><boxGeometry args={[0.09, 1.62, 1.55]} /><meshStandardMaterial color={glass} roughness={0.28} metalness={0.12} /></mesh>
        <mesh position={[0.06, 0, 0]}><boxGeometry args={[0.04, 1.74, 1.66]} /><meshBasicMaterial color="#f8f7f0" wireframe /></mesh>
      </group>)}
    </group>)}
    {/* Ground-floor glazed entrance and restrained canopy. */}
    <mesh position={[-3, 1.55, 6.62]}><boxGeometry args={[5.4, 2.6, 0.12]} /><meshStandardMaterial color="#273d43" roughness={0.32} metalness={0.18} /></mesh>
    {[-5.3, -3, -0.7].map(x => <mesh key={x} position={[x, 1.55, 6.72]}><boxGeometry args={[0.075, 2.55, 0.06]} /><meshStandardMaterial color="#d8ddd9" metalness={0.55} /></mesh>)}
    <mesh castShadow position={[-3, 3.05, 7.45]}><boxGeometry args={[8.4, 0.22, 2.3]} /><meshStandardMaterial color="#e8e6de" roughness={0.75} /></mesh>
    {[-6.6, 0.6].map(x => <mesh key={x} castShadow position={[x, 1.48, 8.1]}><boxGeometry args={[0.22, 2.95, 0.22]} /><meshStandardMaterial color="#e4e2d9" roughness={0.8} /></mesh>)}
    {/* Forecourt paving connects the building approach to the entrance gate. */}
    <mesh receiveShadow position={[-1, 0.035, 17]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[31, 13]} /><meshStandardMaterial color="#b9b8ae" roughness={0.96} />
    </mesh>
    <Html position={[-3, 14.15, 0]} center distanceFactor={30} occlude>
      <div className="world-label">GLA UNIVERSITY · ADMIN BLOCK</div>
    </Html>
  </group>
}

/**
 * Sports precinct blockout informed by GLA's official sports pages and
 * 2026 brochure. Official material confirms a 20-acre sports arena and
 * football, cricket, hockey, basketball, volleyball, athletics and lawn
 * tennis facilities. Exact court arrangement and campus coordinates are
 * not published in the sources reviewed; this playable layout is provisional.
 */
function SportsGrounds() {
  const white = '#f4f1df'
  const courtLine = (x: number, z: number, width: number, depth: number, key: string) =>
    <mesh key={key} position={[x, 0.085, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, depth]} /><meshBasicMaterial color={white} />
    </mesh>
  return <group position={[60, 0, -65]}>
    {/* Open precinct lawn and pedestrian apron. */}
    <mesh receiveShadow position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[136, 110]} /><meshStandardMaterial color="#78966c" roughness={1} />
    </mesh>
    <mesh receiveShadow position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[130, 104]} /><meshStandardMaterial color="#829d72" roughness={1} />
    </mesh>
    {/* Oval athletics circuit around the main football field. */}
    <mesh position={[-14, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[100, 1, 66]}>
      <ringGeometry args={[0.43, 0.5, 80]} /><meshStandardMaterial color="#a85e45" roughness={0.9} />
    </mesh>
    {[0.438, 0.454, 0.47, 0.486].map((radius, i) => <mesh key={i} position={[-14, 0.082 + i * 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[100, 1, 66]}>
      <ringGeometry args={[radius, radius + 0.0018, 80]} /><meshBasicMaterial color="#f0e7d7" />
    </mesh>)}
    {/* Football / multi-use grass pitch with full readable markings. */}
    <mesh receiveShadow position={[-14, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[72, 42]} /><meshStandardMaterial color="#4c8a55" roughness={0.94} />
    </mesh>
    {courtLine(-14, 0, 0.16, 42, 'pitch-midline')}
    <mesh position={[-14, 0.087, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[8.9, 9.08, 48]} /><meshBasicMaterial color={white} /></mesh>
    {[-1, 1].map(side => <group key={side}>
      {courtLine(-14, side * 16, 22, 0.14, 'box-'+side)}
      {courtLine(-14, side * 20.9, 0.14, 0.14, 'goal-line-'+side)}
      <mesh position={[-14, 0.085, side * 15.7]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[22, 0.14]} /><meshBasicMaterial color={white} /></mesh>
      <mesh position={[-14, 0.086, side * 21.9]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[72, 0.14]} /><meshBasicMaterial color={white} /></mesh>
      <group position={[-14, 0, side * 21.7]}>
        {[-3.65, 3.65].map(x => <mesh key={x} castShadow position={[x, 1.22, 0]}><cylinderGeometry args={[0.075, 0.075, 2.44, 8]} /><meshStandardMaterial color="#f2f1e8" metalness={0.3} /></mesh>)}
        <mesh castShadow position={[0, 2.44, 0]}><boxGeometry args={[7.45, 0.12, 0.12]} /><meshStandardMaterial color="#f2f1e8" metalness={0.3} /></mesh>
        <mesh position={[0, 1.2, side * 1.25]}><planeGeometry args={[7.2, 2.3]} /><meshBasicMaterial color="#e7e9dc" transparent opacity={0.18} side={2} /></mesh>
      </group>
    </group>)}
    {/* Basketball court: asphalt base, key, centre circle, boards and hoops. */}
    <group position={[43, 0, -25]}>
      <mesh receiveShadow position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[28, 15]} /><meshStandardMaterial color="#b8794d" roughness={0.88} /></mesh>
      <mesh position={[0, 0.086, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[2.8, 2.94, 40]} /><meshBasicMaterial color={white} /></mesh>
      {courtLine(0, 0, 0.12, 15, 'basket-mid')}
      {[-1, 1].map(side => <group key={side}>
        <mesh position={[side * 11.2, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5.6, 7.2]} /><meshBasicMaterial color="#f0d7b8" transparent opacity={0.22} side={2} /></mesh>
        <mesh position={[side * 13.1, 3.25, 0]}><boxGeometry args={[0.12, 1.05, 1.8]} /><meshStandardMaterial color="#e8eee9" roughness={0.4} /></mesh>
        <mesh position={[side * 12.1, 2.9, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.46, 0.045, 8, 24]} /><meshStandardMaterial color="#e8a65b" metalness={0.4} /></mesh>
        <mesh position={[side * 11.5, 2.55, 0]}><boxGeometry args={[0.08, 0.12, 0.08]} /><meshStandardMaterial color="#d8d9d4" /></mesh>
      </group>)}
      {[-14, 14].map(x => courtLine(x, 0, 0.12, 15, 'basket-edge-'+x))}
      {[-7.5, 7.5].map(z => courtLine(0, z, 28, 0.12, 'basket-edge-z'+z))}
      <Html position={[0, 5.5, -8.5]} center><div className="world-label">BASKETBALL COURT</div></Html>
    </group>
    {/* Lawn tennis court with net and posts. */}
    <group position={[43, 0, 1]}>
      <mesh receiveShadow position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[25, 12]} /><meshStandardMaterial color="#477e72" roughness={0.9} /></mesh>
      {courtLine(0, 0, 0.12, 12, 'tennis-net-line')}
      {courtLine(0, -5.8, 25, 0.12, 'tennis-edge-a')}
      {courtLine(0, 5.8, 25, 0.12, 'tennis-edge-b')}
      {courtLine(-12.4, 0, 0.12, 12, 'tennis-edge-c')}
      {courtLine(12.4, 0, 0.12, 12, 'tennis-edge-d')}
      {courtLine(0, -4.2, 0.12, 8.4, 'tennis-service-a')}
      {courtLine(0, 4.2, 0.12, 8.4, 'tennis-service-b')}
      <mesh position={[0, 0.95, 0]}><planeGeometry args={[25, 0.85]} /><meshStandardMaterial color="#e3e5df" transparent opacity={0.72} side={2} /></mesh>
      {[-12.6, 12.6].map(x => <mesh key={x} position={[x, 0.95, 0]}><cylinderGeometry args={[0.06, 0.06, 1.9, 8]} /><meshStandardMaterial color="#e7e8e2" metalness={0.35} /></mesh>)}
      <Html position={[0, 4.8, -7.5]} center><div className="world-label">LAWN TENNIS</div></Html>
    </group>
    {/* Volleyball court and net. */}
    <group position={[43, 0, 25]}>
      <mesh receiveShadow position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[18, 9]} /><meshStandardMaterial color="#b8a276" roughness={0.95} /></mesh>
      {courtLine(0, 0, 0.12, 9, 'volley-mid')}
      {courtLine(0, -4.4, 18, 0.12, 'volley-a')}
      {courtLine(0, 4.4, 18, 0.12, 'volley-b')}
      {courtLine(-8.9, 0, 0.12, 9, 'volley-c')}
      {courtLine(8.9, 0, 0.12, 9, 'volley-d')}
      <mesh position={[0, 1.2, 0]}><planeGeometry args={[18, 1.05]} /><meshStandardMaterial color="#f0eee7" transparent opacity={0.7} side={2} /></mesh>
      {[-9, 9].map(x => <mesh key={x} position={[x, 1.2, 0]}><cylinderGeometry args={[0.055, 0.055, 2.4, 8]} /><meshStandardMaterial color="#e7e8e2" /></mesh>)}
      <Html position={[0, 4.5, -6.2]} center><div className="world-label">VOLLEYBALL COURT</div></Html>
    </group>
    {/* Campus access walk, spectator benches and low perimeter planting. */}
    <mesh receiveShadow position={[0, 0.045, 54]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 5]} /><meshStandardMaterial color="#c7c5b9" roughness={0.96} /></mesh>
    {[-48, 48].map(x => <group key={x} position={[x, 0, 43]}>
      <mesh castShadow position={[0, 0.52, 0]}><boxGeometry args={[8, 0.18, 1.1]} /><meshStandardMaterial color="#886b4d" roughness={0.82} /></mesh>
      {[-3.2, 3.2].map(dx => <mesh key={dx} position={[dx, 0.25, 0]}><boxGeometry args={[0.12, 0.5, 0.85]} /><meshStandardMaterial color="#59696b" metalness={0.25} /></mesh>)}
    </group>)}
    <Html position={[-14, 7, -34]} center distanceFactor={44}><div className="world-label">GLA SPORTS FACILITIES · OUTDOOR ARENA</div></Html>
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

/**
 * Computer Engineering & Application lab interior, guided by the official
 * GLA virtual-tour image. The reference visibly shows bright lime-green
 * shared worktables, laptop-based student work and a bright window-lit room.
 * Exact room dimensions and workstation count are not published, so the
 * room shell and station spacing remain gameplay-scale approximations.
 */
function AcademicInterior() {
  const rows = [-4.2, -0.2, 3.8]
  const stations = [-4.8, -1.6, 1.6, 4.8]
  return <>
    <RigidBody type="fixed" colliders="cuboid" position={[0, -0.3, 0]}>
      <mesh receiveShadow><boxGeometry args={[20, 0.6, 18]} /><meshStandardMaterial color="#d4d3cb" roughness={0.92} /></mesh>
    </RigidBody>
    {[
      { p: [-10, 2.7, 0] as [number,number,number], s: [0.5, 5.4, 18] as [number,number,number] },
      { p: [10, 2.7, 0] as [number,number,number], s: [0.5, 5.4, 18] as [number,number,number] },
      { p: [0, 2.7, -9] as [number,number,number], s: [20, 5.4, 0.5] as [number,number,number] },
      { p: [-6.5, 2.7, 9] as [number,number,number], s: [7, 5.4, 0.5] as [number,number,number] },
      { p: [6.5, 2.7, 9] as [number,number,number], s: [7, 5.4, 0.5] as [number,number,number] }
    ].map((item, i) => <RigidBody key={i} type="fixed" colliders="cuboid" position={item.p}>
      <mesh castShadow receiveShadow><boxGeometry args={item.s} /><meshStandardMaterial color="#f0eee7" roughness={0.9} /></mesh>
    </RigidBody>)}
    {/* Daylit side windows, inspired by the bright GLA lab photograph. */}
    {[-1, 1].map(side => <group key={side} position={[side * 9.72, 3.1, -0.1]}>
      {[-5.7, -1.9, 1.9, 5.7].map((z, i) => <group key={i} position={[0, 0, z]}>
        <mesh><boxGeometry args={[0.06, 2.15, 2.9]} /><meshStandardMaterial color="#8fc4d0" roughness={0.24} metalness={0.12} emissive="#4b8c9a" emissiveIntensity={0.12} /></mesh>
        <mesh position={[-side * 0.045, 0, 0]}><boxGeometry args={[0.05, 2.28, 3.02]} /><meshBasicMaterial color="#f8f7f0" wireframe /></mesh>
        <mesh position={[-side * 0.08, 0, 0]}><boxGeometry args={[0.08, 0.07, 3.08]} /><meshStandardMaterial color="#f8f7f0" /></mesh>
      </group>)}
    </group>)}
    <mesh position={[0, 5.35, 0]}><boxGeometry args={[19.5, 0.2, 17.5]} /><meshStandardMaterial color="#f4f2ec" roughness={0.86} /></mesh>
    {/* Front teaching display. */}
    <mesh position={[0, 2.65, -8.68]}><boxGeometry args={[7.4, 2.2, 0.12]} /><meshStandardMaterial color="#263b43" roughness={0.65} /></mesh>
    <mesh position={[0, 2.65, -8.58]}><boxGeometry args={[6.9, 1.7, 0.03]} /><meshStandardMaterial color="#172a34" emissive="#173f4b" emissiveIntensity={0.25} roughness={0.35} /></mesh>
    <mesh position={[0, 3.82, -8.55]}><boxGeometry args={[3.5, 0.08, 0.08]} /><meshStandardMaterial color="#9de4d1" emissive="#4c9b88" emissiveIntensity={0.45} /></mesh>
    {/* Shared vivid-green worktables and laptop stations. */}
    {rows.map((z, row) => <group key={row} position={[0, 0, z]}>
      <RigidBody type="fixed" colliders="cuboid" position={[0, 1.02, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[14.8, 0.18, 1.28]} /><meshStandardMaterial color="#b8df39" roughness={0.58} metalness={0.04} /></mesh>
      </RigidBody>
      {[-6.9, -2.3, 2.3, 6.9].map(x => <mesh key={x} position={[x, 0.51, 0]}>
        <boxGeometry args={[0.1, 1, 1.05]} /><meshStandardMaterial color="#66716b" metalness={0.25} roughness={0.55} />
      </mesh>)}
      {stations.map((x, station) => <group key={station} position={[x, 1.12, -0.08]}>
        {/* Laptop base, keyboard deck, hinge and upright display. */}
        <mesh castShadow position={[0, 0.035, 0.12]}><boxGeometry args={[0.92, 0.07, 0.62]} /><meshStandardMaterial color="#b8c0c0" metalness={0.62} roughness={0.38} /></mesh>
        <mesh position={[0, 0.075, 0.15]}><boxGeometry args={[0.7, 0.012, 0.34]} /><meshStandardMaterial color="#26343a" roughness={0.55} /></mesh>
        <mesh castShadow position={[0, 0.34, -0.17]} rotation={[-0.12, 0, 0]}><boxGeometry args={[0.9, 0.56, 0.055]} /><meshStandardMaterial color="#27363d" metalness={0.45} roughness={0.34} /></mesh>
        <mesh position={[0, 0.34, -0.137]} rotation={[-0.12, 0, 0]}><planeGeometry args={[0.79, 0.45]} /><meshStandardMaterial color="#5c9eae" emissive="#285867" emissiveIntensity={0.28} roughness={0.25} /></mesh>
        <mesh position={[0, 0.075, 0.48]}><boxGeometry args={[0.16, 0.025, 0.11]} /><meshStandardMaterial color="#e8e7df" roughness={0.7} /></mesh>
      </group>)}
      {/* Student chairs on the aisle side of each shared table. */}
      {stations.map((x, seat) => <group key={seat} position={[x, 0, 1.35]}>
        <mesh castShadow position={[0, 0.52, 0]}><boxGeometry args={[0.82, 0.12, 0.72]} /><meshStandardMaterial color="#d9dedb" roughness={0.62} /></mesh>
        <mesh castShadow position={[0, 1.02, 0.29]}><boxGeometry args={[0.82, 0.9, 0.12]} /><meshStandardMaterial color="#d9dedb" roughness={0.62} /></mesh>
        {[-0.3, 0.3].map(dx => <mesh key={dx} position={[dx, 0.26, 0]}><boxGeometry args={[0.055, 0.52, 0.055]} /><meshStandardMaterial color="#58676b" metalness={0.45} roughness={0.42} /></mesh>)}
      </group>)}
    </group>)}
    <Html position={[0, 4.45, -8.25]} center><div className="world-label">COMPUTER ENGINEERING & APPLICATION</div></Html>
    <Html position={[0, 2.15, -0.2]} center distanceFactor={18}><div className="world-label academic-world-label">COMPUTER LAB · START LAB SESSION</div></Html>
    <Html position={[0, 2.7, 7.7]} center><div className="world-label">CAMPUS EXIT</div></Html>
    {/* Soft neutral illumination with cool daylight from both sides. */}
    <ambientLight intensity={0.92} />
    <pointLight position={[0, 4.5, -2]} intensity={24} distance={18} color="#fff4dd" />
    <pointLight position={[-7, 3.8, 1]} intensity={14} distance={12} color="#d8f1ff" />
    <pointLight position={[7, 3.8, 1]} intensity={14} distance={12} color="#d8f1ff" />
    <pointLight position={[0, 4.7, 6]} intensity={10} distance={10} color="#efffd0" />
  </>
}

function wallColor(index: number) { return index % 2 ? '#d7d1c2' : '#d1cbbd' }


/**
 * GD Subway exterior blockout based on the official GLA 2026 brochure exterior
 * photograph and the university's Campus Facilities description. The source
 * confirms a glass-fronted retail/food hub, illuminated GD SUBWAY sign, outlet
 * frontage and outdoor gathering space. The hidden floor plan and dimensions
 * are not published, so this is an exterior-only gameplay blockout.
 */
function GDSubway() {
  const shopBays = [-18, -9, 0, 9, 18]
  return <group position={[46, 0, -104]}>
    {/* Broad paved forecourt and approach apron facing the football ground. */}
    <mesh receiveShadow position={[0, 0.035, 13.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[58, 10]} />
      <meshStandardMaterial color="#b9b9ae" roughness={0.94} />
    </mesh>
    {/* Solid collision volume: the brochure confirms an exterior, not an interior plan. */}
    <RigidBody type="fixed" colliders="cuboid" position={[0, 4, 0]}>
      <mesh visible={false}><boxGeometry args={[48, 8, 16]} /><meshBasicMaterial transparent opacity={0} /></mesh>
    </RigidBody>
    <mesh castShadow receiveShadow position={[0, 4, -7.8]}>
      <boxGeometry args={[48, 8, 0.4]} />
      <meshStandardMaterial color="#e7e6df" roughness={0.82} />
    </mesh>
    {[-23.8, 23.8].map(x => <mesh key={x} castShadow receiveShadow position={[x, 4, 0]}>
      <boxGeometry args={[0.4, 8, 16]} />
      <meshStandardMaterial color="#e7e6df" roughness={0.82} />
    </mesh>)}
    <mesh castShadow receiveShadow position={[0, 8.08, 0]}>
      <boxGeometry args={[48.4, 0.35, 16.4]} />
      <meshStandardMaterial color="#f0eee7" roughness={0.78} />
    </mesh>
    <mesh castShadow position={[0, 7.05, 8.02]}>
      <boxGeometry args={[48, 1.85, 0.35]} />
      <meshStandardMaterial color="#e7e6df" roughness={0.82} />
    </mesh>
    {/* Long glass storefront elevation and slim dark structural mullions. */}
    <mesh position={[0, 3.15, 8.06]}>
      <boxGeometry args={[45.5, 5.4, 0.12]} />
      <meshStandardMaterial color="#71949a" roughness={0.2} metalness={0.22} transparent opacity={0.68} />
    </mesh>
    {[-23, -14, -5, 4, 13, 22].map(x => <mesh key={x} position={[x, 3.2, 8.16]}>
      <boxGeometry args={[0.18, 6.2, 0.22]} />
      <meshStandardMaterial color="#35464a" metalness={0.58} roughness={0.38} />
    </mesh>)}
    {[0.65, 5.75].map(y => <mesh key={y} position={[0, y, 8.17]}>
      <boxGeometry args={[46, 0.13, 0.2]} />
      <meshStandardMaterial color="#35464a" metalness={0.52} roughness={0.4} />
    </mesh>)}
    {/* Glazed entry doors and reflected shop lighting. */}
    <mesh position={[0, 2.35, 8.24]}>
      <boxGeometry args={[3.1, 3.5, 0.08]} />
      <meshStandardMaterial color="#b4c9c8" roughness={0.18} metalness={0.28} transparent opacity={0.72} />
    </mesh>
    <mesh position={[0, 2.35, 8.3]}>
      <boxGeometry args={[0.07, 3.5, 0.08]} />
      <meshStandardMaterial color="#e0e5df" metalness={0.62} />
    </mesh>
    {/* Individual outlet fascia panels; names stay within verified GLA facility uses. */}
    {shopBays.map((x, i) => <group key={x} position={[x, 5.15, 8.25]}>
      <mesh><boxGeometry args={[8.35, 0.82, 0.22]} /><meshStandardMaterial color={i % 2 ? "#263f48" : "#344c4d"} roughness={0.52} /></mesh>
      <Html position={[0, 0, 0.16]} center distanceFactor={24}>
        <div style={{ color: "#f5f2e9", font: "700 10px Arial,sans-serif", letterSpacing: ".09em", whiteSpace: "nowrap", textShadow: "0 1px 3px #102027" }}>
          {i === 2 ? "THE FUSION BISTRO" : i === 0 ? "STUDENT STORES" : i === 1 ? "CAFÉ & JUICE" : i === 3 ? "DAILY ESSENTIALS" : "PLAY ZONE"}
        </div>
      </Html>
    </group>)}
    {/* Projecting canopy, warm soffit lights and the prominent illuminated identity sign. */}
    <mesh castShadow position={[0, 6.35, 8.75]}>
      <boxGeometry args={[49.5, 0.38, 2.1]} />
      <meshStandardMaterial color="#d8d8d0" roughness={0.72} />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-21 + i * 3.82, 6.12, 9.05]}>
      <cylinderGeometry args={[0.075, 0.075, 0.045, 12]} />
      <meshStandardMaterial color="#fff1cf" emissive="#ffdca3" emissiveIntensity={1.1} />
    </mesh>)}
    <mesh castShadow position={[0, 8.42, 8.22]}>
      <boxGeometry args={[28, 1.6, 0.5]} />
      <meshStandardMaterial color="#1d2e31" roughness={0.38} metalness={0.2} />
    </mesh>
    <Html position={[0, 8.42, 8.52]} center distanceFactor={30}>
      <div style={{ display: "flex", alignItems: "center", gap: "9px", padding: "7px 18px", color: "#fff", background: "#182c30", border: "1px solid #d5c79a", boxShadow: "0 4px 18px #08151c88", font: "800 20px Arial,sans-serif", letterSpacing: ".12em", whiteSpace: "nowrap" }}>
        <span style={{ color: "#f5f1e8" }}>GD</span><span style={{ color: "#f28b32" }}>SUBWAY</span>
      </div>
    </Html>
    {/* Outdoor social seating and planted edges visible in the official exterior view. */}
    {[-18, -6, 6, 18].map((x, i) => <group key={x} position={[x, 0, 14.5]}>
      <mesh castShadow position={[0, 0.82, 0]}><cylinderGeometry args={[0.72, 0.72, 0.14, 20]} /><meshStandardMaterial color="#d9d5c8" roughness={0.55} /></mesh>
      <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.09, 0.12, 0.78, 10]} /><meshStandardMaterial color="#46585a" metalness={0.35} /></mesh>
      {[-1, 1].map(side => <mesh key={side} castShadow position={[side * 1.1, 0.48, 0]}><boxGeometry args={[0.95, 0.12, 0.9]} /><meshStandardMaterial color={i % 2 ? "#6d7d76" : "#9a8061"} roughness={0.8} /></mesh>)}
    </group>)}
    {[-26, 26].map(x => <group key={x} position={[x, 0, 11]}>
      <mesh receiveShadow position={[0, 0.42, 0]}><boxGeometry args={[2.2, 0.84, 1.5]} /><meshStandardMaterial color="#6c7967" roughness={0.95} /></mesh>
      {[-0.55, 0, 0.55].map((dx, i) => <mesh key={i} castShadow position={[dx, 1.18 + (i % 2) * 0.22, 0]}><sphereGeometry args={[0.62, 10, 8]} /><meshStandardMaterial color="#557a58" roughness={0.95} /></mesh>)}
    </group>)}
    <Html position={[0, 10.1, 0]} center distanceFactor={34} occlude>
      <div className="world-label">GD SUBWAY · CAMPUS LIFESTYLE HUB</div>
    </Html>
    <pointLight position={[-15, 5.5, 9]} intensity={18} distance={22} color="#ffe3b7" />
    <pointLight position={[15, 5.5, 9]} intensity={18} distance={22} color="#ffe3b7" />
  </group>
}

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


/**
 * Reference-led auditorium blockout. The official GLA 2026 brochure confirms
 * amphitheatre-style tiered wooden seating/desks, a front lectern, bright
 * white interior and window blinds. Exact dimensions/seat count remain
 * provisional until a complete walkthrough or measured plan is available.
 */
function AuditoriumInterior() {
  const rows = [-1.4, -3.4, -5.4, -7.4]
  return <>
    <RigidBody type="fixed" colliders="cuboid" position={[0, -0.3, 0]}>
      <mesh receiveShadow><boxGeometry args={[22, 0.6, 20]} /><meshStandardMaterial color="#d9d9d4" roughness={0.88} /></mesh>
    </RigidBody>
    {[
      { p: [-11, 3, 0] as [number,number,number], s: [0.5, 6, 20] as [number,number,number] },
      { p: [11, 3, 0] as [number,number,number], s: [0.5, 6, 20] as [number,number,number] },
      { p: [0, 3, -10] as [number,number,number], s: [22, 6, 0.5] as [number,number,number] },
      { p: [-7.25, 3, 10] as [number,number,number], s: [7.5, 6, 0.5] as [number,number,number] },
      { p: [7.25, 3, 10] as [number,number,number], s: [7.5, 6, 0.5] as [number,number,number] }
    ].map((wall, i) => <RigidBody key={i} type="fixed" colliders="cuboid" position={wall.p}>
      <mesh castShadow receiveShadow><boxGeometry args={wall.s} /><meshStandardMaterial color="#f0efea" roughness={0.92} /></mesh>
    </RigidBody>)}
    <mesh position={[0, 5.9, 0]}><boxGeometry args={[21.5, 0.2, 19.5]} /><meshStandardMaterial color="#e9e8e2" roughness={0.85} /></mesh>
    {/* Front presentation wall and projection surface */}
    <mesh position={[0, 3.25, -9.68]}><boxGeometry args={[9.5, 3.2, 0.12]} /><meshStandardMaterial color="#ecece8" roughness={0.8} /></mesh>
    <mesh position={[0, 3.35, -9.58]}><boxGeometry args={[7.8, 2.5, 0.05]} /><meshStandardMaterial color="#34434a" emissive="#1b2a31" emissiveIntensity={0.22} roughness={0.4} /></mesh>
    {/* Raised front stage */}
    <RigidBody type="fixed" colliders="cuboid" position={[0, 0.28, -7.65]}>
      <mesh castShadow receiveShadow><boxGeometry args={[14, 0.55, 3.2]} /><meshStandardMaterial color="#b8b8b1" roughness={0.78} /></mesh>
    </RigidBody>
    <mesh castShadow position={[0, 1.35, -7.1]}><boxGeometry args={[0.95, 1.85, 0.62]} /><meshStandardMaterial color="#8c684a" roughness={0.7} /></mesh>
    <mesh position={[0, 2.32, -7.1]}><boxGeometry args={[1.2, 0.12, 0.8]} /><meshStandardMaterial color="#6d4d38" roughness={0.65} /></mesh>
    {/* Amphitheatre tiers with wooden bench/desks and restrained metal supports */}
    {rows.map((z, row) => <group key={row} position={[0, row * 0.28, z]}>
      <RigidBody type="fixed" colliders="cuboid" position={[0, row * 0.16 + 0.12, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[18, 0.28, 1.35]} /><meshStandardMaterial color="#c5c3bb" roughness={0.88} /></mesh>
      </RigidBody>
      {[-7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2].map((x, seat) => <group key={seat} position={[x, row * 0.16 + 0.34, 0]}>
        <mesh castShadow position={[0, 0.32, -0.12]}><boxGeometry args={[1.75, 0.12, 0.55]} /><meshStandardMaterial color="#8b6446" roughness={0.72} /></mesh>
        <mesh castShadow position={[0, 0.66, -0.34]}><boxGeometry args={[1.75, 0.55, 0.12]} /><meshStandardMaterial color="#79563e" roughness={0.74} /></mesh>
        <mesh position={[0, 0.19, 0.18]}><boxGeometry args={[0.08, 0.38, 0.08]} /><meshStandardMaterial color="#59646a" metalness={0.45} roughness={0.4} /></mesh>
      </group>)}
    </group>)}
    {/* Side window bands with pale blinds: visual reference cue from brochure */}
    {[-1, 1].map(side => <group key={side} position={[side * 10.72, 3.2, 0]}>
      {[-6, -2, 2, 6].map((z, i) => <group key={i} position={[0, 0, z]}>
        <mesh><boxGeometry args={[0.04, 2.15, 2.7]} /><meshStandardMaterial color="#9bb8c0" roughness={0.3} metalness={0.1} /></mesh>
        {Array.from({length: 7}, (_, k) => <mesh key={k} position={[side * -0.035, 0.88 - k * 0.29, 0]}><boxGeometry args={[0.06, 0.035, 2.65]} /><meshStandardMaterial color="#e4e2d9" roughness={0.9} /></mesh>)}
      </group>)}
    </group>)}
    {/* Ceiling light panels */}
    {[-6, -2, 2, 6].map((z, i) => <group key={i} position={[0, 5.72, z]}>
      <mesh><boxGeometry args={[3.2, 0.07, 0.55]} /><meshStandardMaterial color="#fff8e8" emissive="#fff0cc" emissiveIntensity={0.55} /></mesh>
      <pointLight position={[0, -1.2, 0]} intensity={8} distance={9} color="#fff0d6" />
    </group>)}
    <Html position={[0, 4.9, -9.45]} center><div className="world-label">GLA AUDITORIUM · PRESENTATION STAGE</div></Html>
    <Html position={[0, 2.25, -1.4]} center distanceFactor={18}><div className="world-label academic-world-label">EVENT SEATING · INTERACT TO ATTEND</div></Html>
    <Html position={[0, 2.7, 8.7]} center><div className="world-label">CAMPUS EXIT</div></Html>
    <ambientLight intensity={0.92} />
    <pointLight position={[0, 4.7, -7]} intensity={22} distance={16} color="#fff0d9" />
    <pointLight position={[-8, 4.2, 2]} intensity={10} distance={12} color="#e2f1ff" />
    <pointLight position={[8, 4.2, 2]} intensity={10} distance={12} color="#e2f1ff" />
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
  // Keep hooks unconditional: this component stays mounted while zones switch.
  const lamps = useMemo(() => Array.from({ length: 16 }, (_, i) => [-28 + i * 3.7, 0, 8] as [number, number, number]), [])
  if (interior === 'auditorium') return <AuditoriumInterior />
  if (interior === 'cafeteria') return <CafeteriaInterior />
  if (interior === 'academic') return <AcademicInterior />
  if (interior === 'library' || interior === true) return <LibraryInterior />
  return <>
    <RigidBody type="fixed" colliders="cuboid">
      <mesh receiveShadow position={[0, -0.35, 0]}><boxGeometry args={[260, 0.7, 260]} /><meshStandardMaterial color="#7f9e76" roughness={1} /></mesh>
    </RigidBody>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><planeGeometry args={[260, 260]} /><meshStandardMaterial color="#86a77a" roughness={1} /></mesh>
    <Walkway />
    {/* Sports access spur joins the existing campus cross-road. */}
    <mesh receiveShadow position={[29, 0.024, -4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[58, 8]} /><meshStandardMaterial color="#c4c3b4" roughness={0.95} /></mesh>
    <mesh receiveShadow position={[58, 0.026, -7]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 14]} /><meshStandardMaterial color="#c4c3b4" roughness={0.95} /></mesh>
    <SportsGrounds />
    <GDSubway />
    <CampusEntranceGate />
    <AdminBlock />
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