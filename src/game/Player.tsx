import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'

type Zone = 'campus' | 'library' | 'academic' | 'cafeteria' | 'auditorium' | 'subway'
type Props = { active: boolean; move: { x: number; y: number }; zone: Zone; onPosition: (x: number, z: number) => void }

export function Player({ active, move, zone, onPosition }: Props) {
  const body = useRef<RapierRigidBody>(null)
  const activeRef = useRef(active)
  activeRef.current = active
  const avatar = useRef<THREE.Group>(null)
  const keys = useRef<Record<string, boolean>>({})
  const previousJump = useRef(false)
  const { camera } = useThree()
  const direction = useRef(new THREE.Vector3())
  const cameraTarget = useRef(new THREE.Vector3())
  const lookTarget = useRef(new THREE.Vector3())
  const positionClock = useRef(0)
  const orbit = useRef({ yaw: 0, pitch: 0.08 })
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const previousZone = useRef<Zone>(zone)

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)) {
        keys.current[event.code] = true
        if (event.code === 'Space') event.preventDefault()
      }
    }
    const up = (event: KeyboardEvent) => { keys.current[event.code] = false }
    const clear = () => { keys.current = {}; previousJump.current = false }
    const pointerDown = (event: PointerEvent) => {
      if (!activeRef.current || !(event.target instanceof HTMLCanvasElement)) return
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }
    const pointerMove = (event: PointerEvent) => {
      if (!drag.current || drag.current.id !== event.pointerId || !activeRef.current) return
      const dx = event.clientX - drag.current.x
      const dy = event.clientY - drag.current.y
      drag.current.x = event.clientX
      drag.current.y = event.clientY
      orbit.current.yaw -= dx * 0.004
      orbit.current.pitch = THREE.MathUtils.clamp(orbit.current.pitch + dy * 0.003, -0.22, 0.48)
    }
    const pointerUp = (event: PointerEvent) => { if (drag.current?.id === event.pointerId) drag.current = null }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('pointerdown', pointerDown)
    window.addEventListener('pointermove', pointerMove)
    window.addEventListener('pointerup', pointerUp)
    window.addEventListener('pointercancel', pointerUp)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('pointerdown', pointerDown)
      window.removeEventListener('pointermove', pointerMove)
      window.removeEventListener('pointerup', pointerUp)
      window.removeEventListener('pointercancel', pointerUp)
      window.removeEventListener('blur', clear)
    }
  }, [])

  useEffect(() => {
    const inside = zone === 'library' || zone === 'academic' || zone === 'cafeteria' || zone === 'auditorium' || zone === 'subway'
    const next = inside
      ? { x: 0, y: 1.8, z: 3.8 }
      : previousZone.current === 'academic' ? { x: -20, y: 2.2, z: -17 }
      : previousZone.current === 'cafeteria' ? { x: -21, y: 2.2, z: 35 }
      : previousZone.current === 'auditorium' ? { x: 22, y: 2.2, z: 37 }
      : previousZone.current === 'subway' ? { x: -22, y: 2.2, z: -36 }
      : { x: 21, y: 2.2, z: -18 }
    previousZone.current = zone
    body.current?.setTranslation(next, true)
    body.current?.setLinvel({ x: 0, y: 0, z: 0 }, true)
    keys.current = {}
    previousJump.current = false
    orbit.current.yaw = 0
    orbit.current.pitch = 0.08
  }, [zone])

  useFrame((_, delta) => {
    if (!body.current) return
    const current = body.current
    const position = current.translation()
    const velocity = current.linvel()

    if (!active) {
      keys.current = {}
      previousJump.current = false
      current.setLinvel({ x: 0, y: velocity.y, z: 0 }, true)
    } else {
      const key = keys.current
      const forward = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0) - move.y
      const side = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0) + move.x
      const yaw = orbit.current.yaw
      direction.current.set(side * Math.cos(yaw) - forward * Math.sin(yaw), 0, -side * Math.sin(yaw) - forward * Math.cos(yaw))
      if (direction.current.lengthSq() > 1) direction.current.normalize()

      const sprinting = key.ShiftLeft || key.ShiftRight
      const speed = sprinting ? 8.2 : 5.2
      current.setLinvel({
        x: direction.current.x * speed,
        y: velocity.y,
        z: direction.current.z * speed
      }, true)

      const jumpDown = Boolean(key.Space)
      const grounded = position.y <= 1.03 && Math.abs(velocity.y) < 0.45
      if (jumpDown && !previousJump.current && grounded) {
        current.applyImpulse({ x: 0, y: 5.3, z: 0 }, true)
      }
      previousJump.current = jumpDown

      if (direction.current.lengthSq() > 0.025 && avatar.current) {
        const desiredYaw = Math.atan2(direction.current.x, direction.current.z)
        const currentYaw = avatar.current.rotation.y
        const deltaYaw = Math.atan2(Math.sin(desiredYaw - currentYaw), Math.cos(desiredYaw - currentYaw))
        avatar.current.rotation.y += deltaYaw * Math.min(1, delta * 10)
      }
    }

    positionClock.current += delta
    if (active && positionClock.current >= 0.2) {
      positionClock.current = 0
      onPosition(position.x, position.z)
    }
    lookTarget.current.set(position.x, position.y + 0.95, position.z)
    cameraTarget.current.set(
      position.x + Math.sin(orbit.current.yaw) * 7.2,
      position.y + 4.6 + orbit.current.pitch * 3,
      position.z + Math.cos(orbit.current.yaw) * 7.2
    )
    camera.position.lerp(cameraTarget.current, 1 - Math.exp(-4.2 * delta))
    camera.lookAt(lookTarget.current)

    if (position.y < -15) current.setTranslation({ x: 0, y: 2.2, z: 8 }, true)
  })

  return <RigidBody ref={body} position={[0, 2.2, 8]} colliders={false} enabledRotations={[false, false, false]} linearDamping={0.8} friction={1} restitution={0}>
    <CapsuleCollider args={[0.52, 0.34]} />
    <group ref={avatar}>
      <mesh castShadow position={[0, 0.12, 0]}>
        <capsuleGeometry args={[0.34, 0.72, 6, 12]} />
        <meshStandardMaterial color="#e8f1f7" roughness={0.65} />
      </mesh>
      <mesh castShadow position={[0, 0.72, 0]}>
        <sphereGeometry args={[0.27, 18, 14]} />
        <meshStandardMaterial color="#d6a27e" roughness={0.78} />
      </mesh>
      <mesh castShadow position={[0, 0.96, 0]}>
        <sphereGeometry args={[0.28, 16, 10, 0, Math.PI * 2, 0, 0.8]} />
        <meshStandardMaterial color="#18263b" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.37, 0]}>
        <sphereGeometry args={[0.43, 16, 10]} />
        <meshBasicMaterial color="#78d7c4" transparent opacity={0.12} />
      </mesh>
    </group>
  </RigidBody>
}