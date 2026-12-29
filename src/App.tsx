import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars, Sparkles } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import { GameWorld } from './game/GameWorld'
import { Player } from './game/Player'
import { Compass, Map, Pause, Play, Settings, Volume2, VolumeX, X, Maximize2, Footprints, GraduationCap } from 'lucide-react'

type Screen = 'intro' | 'playing' | 'paused'
export default function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [muted, setMuted] = useState(true)
  const [showMap, setShowMap] = useState(false)
  const [quality, setQuality] = useState<'balanced' | 'performance'>('balanced')
  const [move, setMove] = useState({ x: 0, y: 0 })
  const [location, setLocation] = useState('Central Plaza')
  const [fps, setFps] = useState(60)
  const joystick = useRef<HTMLDivElement>(null)
  const activePointer = useRef<number | null>(null)
  const joyOrigin = useRef({ x: 0, y: 0 })

  const start = useCallback(() => setScreen('playing'), [])
  const togglePause = useCallback(() => setScreen(s => s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.key === 'Escape') togglePause()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [togglePause])

  const joyStart = (e: PointerEvent<HTMLDivElement>) => {
    activePointer.current = e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
    const r = e.currentTarget.getBoundingClientRect()
    joyOrigin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    joyMove(e)
  }
  const joyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== e.pointerId) return
    const dx = e.clientX - joyOrigin.current.x, dy = e.clientY - joyOrigin.current.y
    const len = Math.max(1, Math.hypot(dx, dy)), scale = Math.min(1, 38 / len)
    setMove({ x: dx / len * scale, y: dy / len * scale })
  }
  const joyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== e.pointerId) return
    activePointer.current = null; setMove({ x: 0, y: 0 })
  }

  return <main className="app-shell">
    <div className="game-backdrop">
      <Canvas shadows dpr={quality === 'balanced' ? [1, 1.5] : [0.8, 1]} camera={{ position: [0, 5, 10], fov: 55 }} gl={{ antialias: quality === 'balanced', powerPreference: 'high-performance' }}>
        <color attach="background" args={['#91b9d1']} />
        <fog attach="fog" args={['#a9c9d7', 45, 145]} />
        <ambientLight intensity={0.72} />
        <directionalLight position={[35, 55, 20]} intensity={2.2} castShadow shadow-mapSize={[quality === 'balanced' ? 2048 : 1024, quality === 'balanced' ? 2048 : 1024]} shadow-camera-far={150} shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={70} shadow-camera-bottom={-70} />
        <Environment preset="city" />
        <Stars radius={100} depth={35} count={quality === 'balanced' ? 900 : 250} factor={2} fade speed={0.3} />
        <Sparkles count={quality === 'balanced' ? 55 : 15} scale={[100, 16, 100]} size={2} speed={0.12} opacity={0.28} />
        <Physics gravity={[0, -9.81, 0]}>
          <GameWorld onLocation={setLocation} />
          <Player active={screen === 'playing'} move={move} />
        </Physics>
      </Canvas>
    </div>

    {screen === 'intro' && <section className="intro-screen">
      <div className="intro-top"><div className="brand"><span className="brand-mark">G</span><span>GLA<span className="brand-accent">VERSE</span></span></div><span className="edition">A DIGITAL CAMPUS EXPERIENCE</span></div>
      <div className="intro-content">
        <div className="eyebrow"><span className="live-dot" /> YOUR CAMPUS. YOUR WORLD.</div>
        <h1>Explore beyond<br/><em>the classroom.</em></h1>
        <p>Step into a living 3D campus. Discover places, find your way, and experience university life from a new perspective.</p>
        <button className="primary-btn" onClick={start}><Play size={17} fill="currentColor"/> Enter GLAVERSE <span>↗</span></button>
        <div className="intro-meta"><span><Footprints size={15}/> Free-roam exploration</span><span><GraduationCap size={16}/> Campus world</span></div>
      </div>
      <div className="intro-footer"><span>BUILT FOR EXPLORERS</span><span>01 / THE BEGINNING</span></div>
      <div className="intro-orb orb-one"/><div className="intro-orb orb-two"/>
    </section>}

    {screen !== 'intro' && <header className="hud-top">
      <div className="hud-brand"><span className="brand-mark small">G</span><b>GLA<span className="brand-accent">VERSE</span></b></div>
      <div className="location-pill"><Compass size={15}/><span>{location}</span></div>
      <div className="hud-actions">
        <button className="icon-btn" aria-label="Toggle map" onClick={() => setShowMap(v => !v)}><Map size={18}/></button>
        <button className="icon-btn" aria-label="Settings" onClick={() => setQuality(q => q === 'balanced' ? 'performance' : 'balanced')}><Settings size={18}/></button>
        <button className="icon-btn" aria-label="Toggle sound" onClick={() => setMuted(v => !v)}>{muted ? <VolumeX size={18}/> : <Volume2 size={18}/>}</button>
        <button className="icon-btn pause-btn" aria-label="Pause" onClick={togglePause}><Pause size={18}/></button>
      </div>
    </header>}

    {screen === 'playing' && <>
      <div className="hud-bottom-left"><div className="objective-label">CURRENT OBJECTIVE</div><b>Explore the campus</b><span>Walk around and discover new places.</span></div>
      <div className="control-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Move</span><kbd>SPACE</kbd><span>Jump</span><kbd>SHIFT</kbd><span>Sprint</span></div>
      <div className="joystick-wrap"><div ref={joystick} className="joystick" onPointerDown={joyStart} onPointerMove={joyMove} onPointerUp={joyEnd} onPointerCancel={joyEnd}><div className="joystick-knob" style={{ transform: `translate(${move.x * 34}px, ${move.y * 34}px)` }}/></div><span>MOVE</span></div>
      <button className="mobile-jump" onPointerDown={e => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })) }} onPointerUp={() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', bubbles: true }))}>JUMP</button>
      {showMap && <div className="map-panel"><div className="map-heading"><b>CAMPUS MAP</b><button onClick={() => setShowMap(false)}><X size={16}/></button></div><div className="map-art"><div className="map-road road-a"/><div className="map-road road-b"/><div className="map-building map-library">LIBRARY</div><div className="map-building map-hall">ACADEMIC<br/>BLOCK</div><div className="map-building map-cafe">CAFÉ</div><div className="map-player">●</div></div><small>Illustrative campus map · Phase 2 will add mapped destinations</small></div>}
    </>}
    {screen === 'paused' && <div className="pause-overlay"><div className="pause-card"><div className="pause-kicker">GLAVERSE / PAUSED</div><h2>Take a moment.</h2><p>Your campus is waiting.</p><button className="primary-btn" onClick={togglePause}><Play size={16} fill="currentColor"/> Resume exploring</button><button className="secondary-btn" onClick={() => setScreen('intro')}>Return to title</button><div className="pause-settings"><span>GRAPHICS</span><button onClick={() => setQuality(q => q === 'balanced' ? 'performance' : 'balanced')}>{quality === 'balanced' ? 'BALANCED' : 'PERFORMANCE'}</button></div></div></div>}
    <div className="build-tag">GLAVERSE <span>EARLY ACCESS</span></div>
  </main>
}