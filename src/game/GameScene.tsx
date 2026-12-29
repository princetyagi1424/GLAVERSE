import { Canvas } from '@react-three/fiber'
import { Stars, Sparkles } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import { GameWorld } from './GameWorld'
import { Player } from './Player'

type Zone = 'campus' | 'library' | 'academic' | 'cafeteria' | 'auditorium' | 'subway'
type Quality = 'balanced' | 'performance'
type Props = {
  quality: Quality
  screen: 'intro' | 'playing' | 'paused'
  zone: Zone
  move: { x: number; y: number }
  onLocation: (name: string) => void
  onPosition: (x: number, z: number) => void
}

export default function GameScene({ quality, screen, zone, move, onLocation, onPosition }: Props) {
  return <Canvas shadows={quality === 'balanced'} dpr={quality === 'balanced' ? [1, 1.5] : [0.8, 1]} camera={{ position: [0, 5, 10], fov: 55 }} gl={{ antialias: quality === 'balanced', powerPreference: 'high-performance' }}>
    <color attach="background" args={['#91b9d1']} />
    <fog attach="fog" args={['#a9c9d7', 45, 145]} />
    <ambientLight intensity={0.72} />
    <hemisphereLight args={['#d8efff', '#56664b', 1.05]} />
    <directionalLight position={[35, 55, 20]} intensity={2.2} castShadow={quality === 'balanced'} shadow-mapSize={[quality === 'balanced' ? 2048 : 1024, quality === 'balanced' ? 2048 : 1024]} shadow-camera-far={150} shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={70} shadow-camera-bottom={-70} />
    <Stars radius={100} depth={35} count={quality === 'balanced' ? 900 : 250} factor={2} fade speed={0.3} />
    <Sparkles count={quality === 'balanced' ? 55 : 15} scale={[100, 16, 100]} size={2} speed={0.12} opacity={0.28} />
    <Physics paused={screen !== 'playing'} gravity={[0, -9.81, 0]}>
      <GameWorld onLocation={onLocation} interior={zone} />
      <Player active={screen === 'playing'} move={move} zone={zone} onPosition={onPosition} />
    </Physics>
  </Canvas>
}
