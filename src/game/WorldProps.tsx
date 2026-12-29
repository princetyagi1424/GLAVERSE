import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

type Vec3 = [number, number, number]

function createTreePositions(): Vec3[] {
  const result: Vec3[] = []
  for (let i = 0; i < 46; i++) {
    const z = -68 + i * 3
    result.push([-34 - (i % 3) * 2.5, 0, z], [34 + (i % 4) * 2, 0, z])
  }
  for (let i = 0; i < 16; i++) {
    const x = -30 + i * 4
    result.push([x, 0, -72], [x, 0, 72])
  }
  return result
}

export function Trees() {
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const crownRef = useRef<THREE.InstancedMesh>(null)
  const topRef = useRef<THREE.InstancedMesh>(null)
  const positions = useMemo(createTreePositions, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useLayoutEffect(() => {
    positions.forEach(([x, y, z], index) => {
      const scale = 0.78 + (index % 5) * 0.09
      dummy.position.set(x, y + 1.2 * scale, z)
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      trunkRef.current?.setMatrixAt(index, dummy.matrix)

      dummy.position.set(x, y + 3 * scale, z)
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      crownRef.current?.setMatrixAt(index, dummy.matrix)

      dummy.position.set(x, y + 4.15 * scale, z)
      dummy.scale.setScalar(scale * 0.78)
      dummy.updateMatrix()
      topRef.current?.setMatrixAt(index, dummy.matrix)
    })
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true
    if (crownRef.current) crownRef.current.instanceMatrix.needsUpdate = true
    if (topRef.current) topRef.current.instanceMatrix.needsUpdate = true
  }, [positions, dummy])

  return <>
    <instancedMesh ref={trunkRef} args={[undefined, undefined, positions.length]} castShadow receiveShadow>
      <cylinderGeometry args={[0.12, 0.2, 2.4, 7]} />
      <meshStandardMaterial color="#76543c" roughness={1} />
    </instancedMesh>
    <instancedMesh ref={crownRef} args={[undefined, undefined, positions.length]} castShadow receiveShadow>
      <coneGeometry args={[1.05, 2.8, 8]} />
      <meshStandardMaterial color="#426d4e" roughness={1} />
    </instancedMesh>
    <instancedMesh ref={topRef} args={[undefined, undefined, positions.length]} castShadow receiveShadow>
      <coneGeometry args={[0.78, 2.1, 8]} />
      <meshStandardMaterial color="#56845a" roughness={1} />
    </instancedMesh>
  </>
}

export function Benches() {
  const positions: Vec3[] = [[-12, 0, 4], [12, 0, 4], [-12, 0, -10], [12, 0, -10], [-5, 0, -18], [5, 0, -18]]
  return <>{positions.map(([x, y, z], index) => <group key={index} position={[x, y, z]}>
    <mesh castShadow position={[0, 0.58, 0]}><boxGeometry args={[2.2, 0.13, 0.58]} /><meshStandardMaterial color="#8b6547" roughness={0.82} /></mesh>
    <mesh castShadow position={[0, 0.34, -0.18]}><boxGeometry args={[2.05, 0.48, 0.12]} /><meshStandardMaterial color="#8b6547" roughness={0.82} /></mesh>
    {[-0.78, 0.78].map(side => <mesh key={side} castShadow position={[side, 0.28, 0]}><boxGeometry args={[0.12, 0.56, 0.52]} /><meshStandardMaterial color="#34434a" metalness={0.55} /></mesh>)}
  </group>)}</>
}

export function Planters() {
  const positions: Vec3[] = [[-15, 0, 0], [15, 0, 0], [-15, 0, -14], [15, 0, -14], [-8, 0, 16], [8, 0, 16]]
  return <>{positions.map(([x, y, z], index) => <group key={index} position={[x, y, z]}>
    <mesh receiveShadow position={[0, 0.35, 0]}><boxGeometry args={[3.2, 0.7, 2.1]} /><meshStandardMaterial color="#b8b6a5" roughness={0.95} /></mesh>
    <mesh receiveShadow position={[0, 0.76, 0]}><boxGeometry args={[2.9, 0.12, 1.8]} /><meshStandardMaterial color="#536f50" roughness={1} /></mesh>
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} castShadow position={[-1 + i * 0.5, 1.05 + (i % 2) * 0.12, 0]}><sphereGeometry args={[0.42, 8, 7]} /><meshStandardMaterial color={i % 2 ? '#6d9b60' : '#4f8155'} roughness={1} /></mesh>)}
  </group>)}</>
}