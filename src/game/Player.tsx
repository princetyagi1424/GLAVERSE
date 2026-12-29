import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'

type Props = { active: boolean; move: { x: number; y: number } }
export function Player({ active, move }: Props) {
  const body = useRef<RapierRigidBody>(null)
  const keys = useRef<Record<string, boolean>>({})
  const grounded = useRef(false)
  const { camera } = useThree()
  const direction = useRef(new THREE.Vector3())
  const target = useRef(new THREE.Vector3())
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) { keys.current[e.code] = true; if (e.code === 'Space') e.preventDefault() } }
    const up = (e: KeyboardEvent) => { keys.current[e.code] = false }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [])
  useFrame((_, delta) => {
    if (!body.current) return
    const p = body.current.translation()
    const k = keys.current
    const forward = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - move.y
    const side = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + move.x
    direction.current.set(side, 0, -forward)
    if (direction.current.lengthSq() > 1) direction.current.normalize()
    const speed = (k.ShiftLeft || k.ShiftRight ? 8.2 : 5.2)
    const velocity = body.current.linvel()
    body.current.setLinvel({ x: direction.current.x * speed, y: velocity.y, z: direction.current.z * speed }, true)
    if (k.Space && p.y < 2.2 && Math.abs(velocity.y) < 0.12) body.current.applyImpulse({ x: 0, y: 5.2, z: 0 }, true)
    target.current.set(p.x, p.y + 1.25, p.z)
    const camTarget = new THREE.Vector3(p.x, p.y + 5.3, p.z + 8.5)
    camera.position.lerp(camTarget, 1 - Math.exp(-4.5 * delta))
    camera.lookAt(target.current)
    if (p.y < -15) body.current.setTranslation({ x: 0, y: 3, z: 5 }, true)
  })
  return <RigidBody ref={body} position={[0, 2, 8]} colliders={false} enabledRotations={[false,false,false]} linearDamping={0.8} friction={1} restitution={0}>
    <CapsuleCollider args={[0.52, 0.34]} />
    <group>
      <mesh castShadow position={[0, 0.12, 0]}><capsuleGeometry args={[0.34, 0.72, 6, 12]}/><meshStandardMaterial color="#e8f1f7" roughness={0.65}/></mesh>
      <mesh castShadow position={[0, 0.72, 0]}><sphereGeometry args={[0.27, 18, 14]}/><meshStandardMaterial color="#d6a27e" roughness={0.78}/></mesh>
      <mesh castShadow position={[0, 0.96, 0]}><sphereGeometry args={[0.28, 16, 10, 0, Math.PI * 2, 0, 0.8]}/><meshStandardMaterial color="#18263b" roughness={0.9}/></mesh>
      <mesh position={[0, -0.37, 0]}><sphereGeometry args={[0.43, 16, 10]}/><meshBasicMaterial color="#78d7c4" transparent opacity={0.12}/></mesh>
    </group>
  </RigidBody>
}