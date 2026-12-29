import { useMemo } from 'react'
import { RigidBody } from '@react-three/rapier'
import { Trees } from './WorldProps'

type Props = { onLocation: (name: string) => void }
function Building({ position, size, color, label }: { position: [number,number,number]; size: [number,number,number]; color: string; label: string }) {
  return <group position={position}>
    <RigidBody type="fixed" colliders="cuboid" position={[0, size[1]/2, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={0.82}/></mesh>
    </RigidBody>
    <mesh position={[0, size[1] + 0.08, 0]}><boxGeometry args={[size[0]+0.35,0.16,size[2]+0.35]}/><meshStandardMaterial color="#26384a" roughness={0.65}/></mesh>
    {Array.from({length: Math.max(1, Math.floor(size[1]/1.35))}, (_, floor) => Array.from({length: Math.max(2, Math.floor(size[0]/1.65))}, (_, i) => <mesh key={floor+'-'+i} position={[-size[0]/2+0.85+i*1.65, 1+floor*1.35, size[2]/2+0.012]}><planeGeometry args={[0.72,0.72]}/><meshStandardMaterial color="#8fc7d8" emissive="#35677b" emissiveIntensity={0.16} roughness={0.28}/></mesh>))}
    <mesh position={[0, size[1]+0.22, size[2]/2+0.14]}><boxGeometry args={[Math.min(7,size[0]*0.75),0.55,0.12]}/><meshStandardMaterial color="#12283b" emissive="#153c4c" emissiveIntensity={0.4}/></mesh>
    <group position={[0,size[1]+0.22,size[2]/2+0.22]}><mesh><planeGeometry args={[Math.min(6.8,size[0]*0.7),0.5]}/><meshBasicMaterial color="#e4f8f6"/></mesh></group>
  </group>
}
function Lamp({ position }: { position: [number,number,number] }) {
  return <group position={position}><mesh position={[0,2,0]}><cylinderGeometry args={[0.055,0.08,4,8]}/><meshStandardMaterial color="#334252" metalness={0.65}/></mesh><mesh position={[0,4,0]}><boxGeometry args={[0.65,0.12,0.25]}/><meshStandardMaterial color="#e8d9a5" emissive="#ffe5a5" emissiveIntensity={1.2}/></mesh></group>
}
export function GameWorld({ onLocation }: Props) {
  const lamps = useMemo(() => Array.from({length: 12},(_,i)=>[-23+i*4.2,0,5] as [number,number,number]), [])
  return <>
    <RigidBody type="fixed" colliders="cuboid"><mesh receiveShadow position={[0,-0.35,0]}><boxGeometry args={[180,0.7,180]}/><meshStandardMaterial color="#7f9e76" roughness={1}/></mesh></RigidBody>
    <mesh receiveShadow rotation={[-Math.PI/2,0,0]} position={[0,0.012,0]}><planeGeometry args={[180,180]}/><meshStandardMaterial color="#86a77a" roughness={1}/></mesh>
    <mesh receiveShadow position={[0,0.025,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[12,150]}/><meshStandardMaterial color="#414b52" roughness={0.95}/></mesh>
    <mesh receiveShadow position={[0,0.03,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[150,10]}/><meshStandardMaterial color="#414b52" roughness={0.95}/></mesh>
    {Array.from({length: 18},(_,i)=><mesh key={i} position={[0,0.04,-65+i*7.5]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.18,3.2]}/><meshBasicMaterial color="#e6e3d5"/></mesh>)}
    <Building position={[-18,0,-24]} size={[18,10,13]} color="#c7bba5" label="ACADEMIC BLOCK"/>
    <Building position={[19,0,-26]} size={[16,8,12]} color="#c9d0d0" label="LIBRARY"/>
    <Building position={[-20,0,25]} size={[13,6,11]} color="#c6a98c" label="CAFETERIA"/>
    <Building position={[21,0,25]} size={[19,11,13]} color="#b9c6cb" label="AUDITORIUM"/>
    <group position={[0,0,-4]}><mesh receiveShadow position={[0,0.06,0]}><cylinderGeometry args={[10,10,0.12,48]}/><meshStandardMaterial color="#c8c8b9" roughness={0.95}/></mesh><mesh position={[0,0.14,0]}><cylinderGeometry args={[3.5,3.5,0.22,32]}/><meshStandardMaterial color="#4b9b91" roughness={0.5}/></mesh><mesh position={[0,1.3,0]}><cylinderGeometry args={[0.18,0.18,2.3,12]}/><meshStandardMaterial color="#e7e2d2" metalness={0.2}/></mesh><mesh position={[0,2.55,0]}><sphereGeometry args={[0.55,16,12]}/><meshStandardMaterial color="#a6d9ca" roughness={0.3}/></mesh></group>
    <Trees />
    {lamps.map((p,i)=><Lamp key={i} position={p}/>)}
    <mesh position={[0,0.08,16]}><boxGeometry args={[14,0.16,0.3]}/><meshStandardMaterial color="#e8e2cf"/></mesh>
    <mesh position={[0,0.09,18]}><boxGeometry args={[14,0.16,0.3]}/><meshStandardMaterial color="#e8e2cf"/></mesh>
    <group position={[0,0,11]} onClick={() => onLocation('Central Plaza')}><mesh><boxGeometry args={[0.1,0.1,0.1]}/><meshBasicMaterial transparent opacity={0}/></mesh></group>
  </>
}