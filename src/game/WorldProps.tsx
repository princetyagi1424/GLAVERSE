import { useMemo } from 'react'
function Tree({ position, scale = 1 }: { position: [number,number,number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh castShadow position={[0,1.2,0]}><cylinderGeometry args={[0.12,0.2,2.4,7]}/><meshStandardMaterial color="#76543c" roughness={1}/></mesh>
    <mesh castShadow position={[0,3,0]}><coneGeometry args={[1.05,2.8,8]}/><meshStandardMaterial color="#426d4e" roughness={1}/></mesh>
    <mesh castShadow position={[0,4,0]}><coneGeometry args={[0.78,2.1,8]}/><meshStandardMaterial color="#56845a" roughness={1}/></mesh>
  </group>
}
export function Trees() {
  const positions = useMemo(() => Array.from({length: 75},(_,i) => {
    const side = i % 2 ? 1 : -1, row = Math.floor(i/2)
    return [side*(13 + (row%5)*6.2),0,-62 + row*3.4] as [number,number,number]
  }), [])
  return <>{positions.map((p,i)=><Tree key={i} position={p} scale={0.78 + (i%4)*0.12}/>)}</>
}