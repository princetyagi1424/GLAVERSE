import { lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
const GameScene = lazy(() => import('./game/GameScene'))
import { Compass, Map, Pause, Play, Settings, X, Footprints, GraduationCap } from 'lucide-react'

type Screen = 'intro' | 'playing' | 'paused'
type Landmark = { id: string; name: string; detail: string; x: number; z: number }
const localDayKey = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}` }
const LANDMARKS: Landmark[] = [
  { id: 'plaza', name: 'Central Plaza', detail: 'The heart of campus. Your main meeting point.', x: 0, z: -4 },
  { id: 'admin', name: 'Admin Block', detail: 'The university administrative building near the main entrance.', x: 0, z: 42 },
  { id: 'academic', name: 'Academic Block', detail: 'Learning spaces and classrooms shape the campus day.', x: -20, z: -18 },
  { id: 'library', name: 'Central Library', detail: 'A quiet place to study, research and focus.', x: 21, z: -20 },
  { id: 'cafeteria', name: 'Campus Cafeteria', detail: 'A social stop to recharge between classes.', x: -21, z: 35 },
  { id: 'auditorium', name: 'Auditorium', detail: 'The campus venue for events and big moments.', x: 22, z: 37 },
  { id: 'sports', name: 'Sports Facilities', detail: 'Outdoor sports grounds with athletics, football and court sports.', x: 60, z: -65 },
  { id: 'subway', name: 'GD Subway', detail: 'Covered campus retail concourse west of the plaza path. Placement is provisional.', x: -24, z: -36 },
]
export default function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [zone, setZone] = useState<'campus' | 'library' | 'academic' | 'cafeteria' | 'auditorium' | 'subway'>('campus')
  const [canExitLibrary, setCanExitLibrary] = useState(false)
  const [canStudyLibrary, setCanStudyLibrary] = useState(false)
  const [canAttendClass, setCanAttendClass] = useState(false)
  const [canExitAcademic, setCanExitAcademic] = useState(false)
  const [attendanceComplete, setAttendanceComplete] = useState(() => { try { return window.localStorage.getItem('glaverse-class-attendance') === 'true' } catch { return false } })
  const [canClaimMeal, setCanClaimMeal] = useState(false)
  const [canExitCafeteria, setCanExitCafeteria] = useState(false)
  const [canExitAuditorium, setCanExitAuditorium] = useState(false)
  const [canAttendEvent, setCanAttendEvent] = useState(false)
  const [eventAttended, setEventAttended] = useState(() => { try { return window.localStorage.getItem('glaverse-auditorium-event') === 'true' } catch { return false } })
  const [canOrderSubway, setCanOrderSubway] = useState(false)
  const [canExitSubway, setCanExitSubway] = useState(false)
  const [subwayOrdered, setSubwayOrdered] = useState(() => { try { return window.localStorage.getItem('glaverse-subway-order') === 'true' } catch { return false } })
  const [mealTokens, setMealTokens] = useState(() => { try { return Math.max(0, Number(window.localStorage.getItem('glaverse-meal-tokens')) || 0) } catch { return 0 } })
  const [mealClaimedToday, setMealClaimedToday] = useState(() => { try { return window.localStorage.getItem('glaverse-meal-claim-day') === localDayKey() } catch { return false } })
  const [studyActive, setStudyActive] = useState(false)
  const [studySeconds, setStudySeconds] = useState(20)
  const [studySessions, setStudySessions] = useState(() => {
    try { return Math.max(0, Number(window.localStorage.getItem('glaverse-study-sessions')) || 0) } catch { return 0 }
  })
  const [showMap, setShowMap] = useState(false)
  const [quality, setQuality] = useState<'balanced' | 'performance'>(() => window.matchMedia('(pointer: coarse)').matches ? 'performance' : 'balanced')
  const [move, setMove] = useState({ x: 0, y: 0 })
  const [location, setLocation] = useState('Central Plaza')
  const [nearby, setNearby] = useState<Landmark | null>(null)
  const [discovered, setDiscovered] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('glaverse-discovered-landmarks')
      const parsed: unknown = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed.filter((id): id is string => LANDMARKS.some(item => item.id === id)) : []
    } catch { return [] }
  })
  const interactRef = useRef<() => void>(() => {})
  const [discoveryMessage, setDiscoveryMessage] = useState('')
  const [muted, setMuted] = useState(() => { try { return window.localStorage.getItem('glaverse-muted') === 'true' } catch { return false } })
  const [mapPosition, setMapPosition] = useState({ x: 50, y: 50 })
  const joystick = useRef<HTMLDivElement>(null)
  const activePointer = useRef<number | null>(null)
  const joyOrigin = useRef({ x: 0, y: 0 })

  const start = useCallback(() => setScreen('playing'), [])
  const interact = useCallback(() => {
    if (zone === 'subway') {
      if (canOrderSubway && !subwayOrdered) {
        setSubwayOrdered(true)
        setMealTokens(current => current + 1)
        try { window.localStorage.setItem('glaverse-subway-order', 'true') } catch { /* storage can be unavailable */ }
        setDiscoveryMessage('STALL ORDER PLACED · +1 CAMPUS TOKEN')
        return
      }
      if (canExitSubway) {
        setZone('campus')
        setCanExitSubway(false)
        setCanOrderSubway(false)
        setDiscoveryMessage('RETURNED TO CAMPUS')
      }
      return
    }
    if (zone === 'auditorium') {
      if (canAttendEvent && !eventAttended) {
        setEventAttended(true)
        try { window.localStorage.setItem('glaverse-auditorium-event', 'true') } catch { /* storage can be unavailable */ }
        setDiscoveryMessage('CAMPUS EVENT ATTENDED · PROGRESS SAVED')
        return
      }
      if (canExitAuditorium) {
        setZone('campus')
        setCanExitAuditorium(false)
        setCanAttendEvent(false)
        setDiscoveryMessage('RETURNED TO CAMPUS')
      }
      return
    }
    if (zone === 'cafeteria') {
      if (canClaimMeal && !mealClaimedToday) {
        setMealTokens(current => current + 1)
        setMealClaimedToday(true)
        try { window.localStorage.setItem('glaverse-meal-claim-day', new Date().toLocaleDateString('en-CA')) } catch { /* storage can be unavailable */ }
        setDiscoveryMessage('MEAL CLAIMED · +1 CAMPUS TOKEN')
        return
      }
      if (canExitCafeteria) {
        setZone('campus')
        setCanExitCafeteria(false)
        setDiscoveryMessage('RETURNED TO CAMPUS')
      }
      return
    }
    if (zone === 'academic') {
      if (canAttendClass && !attendanceComplete) {
        setAttendanceComplete(true)
        setDiscoveryMessage('CLASS ATTENDED · ATTENDANCE RECORDED')
        return
      }
      if (!canExitAcademic) return
      setZone('campus')
      setCanExitAcademic(false)
      setDiscoveryMessage('RETURNED TO CAMPUS')
      return
    }
    if (zone === 'library') {
      if (canStudyLibrary && !studyActive) {
        setStudySeconds(20)
        setStudyActive(true)
        setDiscoveryMessage('STUDY SPRINT STARTED · 20 SECONDS')
        return
      }
      if (!canExitLibrary) return
      setStudyActive(false)
      setZone('campus')
      setCanExitLibrary(false)
      setDiscoveryMessage('RETURNED TO CAMPUS')
      return
    }
    if (!nearby) return
    if (nearby.id === 'subway') {
      setDiscovered(current => current.includes('subway') ? current : [...current, 'subway'])
      setZone('subway')
      setDiscoveryMessage('ENTERING GD SUBWAY')
      return
    }
    if (nearby.id === 'auditorium') {
      setDiscovered(current => current.includes('auditorium') ? current : [...current, 'auditorium'])
      setZone('auditorium')
      setDiscoveryMessage('ENTERING GLA AUDITORIUM')
      return
    }
    if (nearby.id === 'cafeteria') {
      setDiscovered(current => current.includes('cafeteria') ? current : [...current, 'cafeteria'])
      setZone('cafeteria')
      setDiscoveryMessage('ENTERING CAMPUS CAFETERIA')
      return
    }
    if (nearby.id === 'academic') {
      setDiscovered(current => current.includes('academic') ? current : [...current, 'academic'])
      setZone('academic')
      setDiscoveryMessage('ENTERING ACADEMIC BLOCK')
      return
    }
    if (nearby.id === 'library') {
      setDiscovered(current => current.includes('library') ? current : [...current, 'library'])
      setZone('library')
      setDiscoveryMessage('ENTERING CENTRAL LIBRARY')
      return
    }
    if (discovered.includes(nearby.id)) {
      setDiscoveryMessage(`Already discovered: ${nearby.name}`)
      return
    }
    setDiscovered(current => current.includes(nearby.id) ? current : [...current, nearby.id])
    setDiscoveryMessage(`LOCATION DISCOVERED · ${nearby.name}`)
  }, [nearby, discovered, zone, canStudyLibrary, studyActive, canExitLibrary, canAttendClass, attendanceComplete, canExitAcademic, canClaimMeal, mealClaimedToday, canExitCafeteria, canAttendEvent, eventAttended, canExitAuditorium, canOrderSubway, subwayOrdered, canExitSubway])
  interactRef.current = interact
  const togglePause = useCallback(() => setScreen(current => current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current), [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'Escape' && (screen === 'playing' || screen === 'paused')) togglePause()
      if (event.code === 'KeyE' && screen === 'playing' && !event.repeat) interactRef.current()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [screen, togglePause])
  useEffect(() => {
    try { window.localStorage.setItem('glaverse-class-attendance', String(attendanceComplete)) } catch { /* storage can be unavailable */ }
  }, [attendanceComplete])
  useEffect(() => {
    try { window.localStorage.setItem('glaverse-meal-tokens', String(mealTokens)) } catch { /* storage can be unavailable */ }
  }, [mealTokens])
  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA')
    setMealClaimedToday(() => { try { return window.localStorage.getItem('glaverse-meal-claim-day') === today } catch { return false } })
  }, [])
  useEffect(() => {
    try { window.localStorage.setItem('glaverse-study-sessions', String(studySessions)) } catch { /* storage can be unavailable */ }
  }, [studySessions])
  useEffect(() => {
    if (!studyActive || screen !== 'playing') return
    if (studySeconds <= 0) {
      setStudyActive(false)
      setStudySessions(current => current + 1)
      setDiscoveryMessage('STUDY SPRINT COMPLETE · SESSION SAVED')
      return
    }
    const timer = window.setTimeout(() => setStudySeconds(current => current - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [studyActive, studySeconds, screen])
  useEffect(() => {
    if (!discoveryMessage) return
    if (!muted) {
      try {
        const ctx = new AudioContext()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = 660
        gain.gain.value = 0.04
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12)
        osc.stop(ctx.currentTime + 0.13)
        window.setTimeout(() => void ctx.close(), 200)
      } catch { /* audio can be blocked */ }
    }
    const timer = window.setTimeout(() => setDiscoveryMessage(''), 2600)
    return () => window.clearTimeout(timer)
  }, [discoveryMessage, muted])

  const joyMove = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return
    const dx = event.clientX - joyOrigin.current.x
    const dy = event.clientY - joyOrigin.current.y
    const length = Math.max(1, Math.hypot(dx, dy))
    const scale = Math.min(1, 38 / length)
    setMove({ x: dx / length * scale, y: dy / length * scale })
  }
  const joyStart = (event: PointerEvent<HTMLDivElement>) => {
    activePointer.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    const rect = event.currentTarget.getBoundingClientRect()
    joyOrigin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    joyMove(event)
  }
  const joyEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return
    activePointer.current = null
    setMove({ x: 0, y: 0 })
  }

  return <main className="app-shell">
    <div className="game-backdrop">
      {screen !== 'intro' && <Suspense fallback={<div className="game-loading" role="status">Loading campus world…</div>}>
        <GameScene quality={quality} screen={screen} zone={zone} move={move} onLocation={setLocation} onPosition={(x, z) => {
          if (zone === 'subway') {
            setCanExitSubway(Math.hypot(x, z - 8.2) < 2.4)
            setCanOrderSubway(Math.hypot(x, z + 6.2) < 3.2 && Math.abs(x) < 4 && !subwayOrdered)
            setLocation('GD Subway · Retail Concourse')
            return
          }
          if (zone === 'auditorium') {
            setCanExitAuditorium(Math.hypot(x, z - 8.2) < 2.4)
            setCanAttendEvent(Math.hypot(x, z + 1.4) < 3.8 && Math.abs(x) < 8)
            setCanExitCafeteria(false)
            setCanExitAcademic(false)
            setCanExitLibrary(false)
            setCanStudyLibrary(false)
            setLocation('GLA Auditorium · Event Hall')
            return
          }
          if (zone === 'cafeteria') {
            setCanExitCafeteria(Math.hypot(x, z - 8.2) < 2.4)
            setCanClaimMeal(Math.hypot(x, z + 4.5) < 3.6 && Math.abs(x) < 5 && !mealClaimedToday)
            setCanExitAcademic(false)
            setCanExitLibrary(false)
            setCanStudyLibrary(false)
            setLocation('Campus Cafeteria · Food Court')
            return
          }
          if (zone === 'library') {
            setCanExitLibrary(Math.hypot(x, z - 8.2) < 2.2)
            setCanStudyLibrary(Math.hypot(x, z - 3) < 4.4 && Math.abs(x) < 7)
            setLocation('Central Library · Interior')
            return
          }
          if (zone === 'academic') {
            setCanExitAcademic(Math.hypot(x, z - 8.2) < 2.4)
            setCanAttendClass(Math.hypot(x, z + 1.8) < 4.2 && Math.abs(x) < 7)
            setCanExitLibrary(false)
            setCanStudyLibrary(false)
            setLocation('Academic Block · Classroom')
            return
          }
          setCanExitAcademic(false)
          setCanExitLibrary(false)
          setCanStudyLibrary(false)
          const px = Math.max(4, Math.min(96, ((x + 130) / 260) * 100))
          const py = Math.max(4, Math.min(96, ((130 - z) / 260) * 100))
          setMapPosition({ x: px, y: py })
          const next = Math.hypot(x, z + 4) < 12 ? 'Central Plaza'
            : Math.abs(x + 20) < 13 && Math.abs(z + 27) < 13 ? 'Academic Block'
            : Math.abs(x - 21) < 13 && Math.abs(z + 29) < 13 ? 'Central Library'
            : Math.abs(x + 21) < 12 && Math.abs(z - 27) < 12 ? 'Campus Cafeteria'
            : Math.abs(x - 22) < 14 && Math.abs(z - 28) < 14 ? 'Auditorium'
            : Math.abs(x) < 18 && Math.abs(z - 42) < 12 ? 'Admin Block'
            : Math.abs(x - 60) < 72 && Math.abs(z + 65) < 58 ? 'Sports Facilities'
            : Math.abs(x + 28) < 16 && Math.abs(z + 36) < 14 ? 'GD Subway'
            : 'Campus Walkway'
          setLocation(current => current === next ? current : next)
          let closest: Landmark | null = null
          let closestDistance = Infinity
          for (const landmark of LANDMARKS) {
            const distance = Math.hypot(x - landmark.x, z - landmark.z)
            if (distance < closestDistance) { closest = landmark; closestDistance = distance }
          }
          const candidate = closestDistance <= 8.5 ? closest : null
          setNearby(current => current?.id === candidate?.id ? current : candidate)
        }} />
      </Suspense>}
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
        <button className="icon-btn" aria-label="Toggle map" onClick={() => setShowMap(value => !value)}><Map size={18}/></button>
        <button className="icon-btn" aria-label="Toggle graphics quality" onClick={() => setQuality(value => value === 'balanced' ? 'performance' : 'balanced')}><Settings size={18}/></button>
        <button className="icon-btn pause-btn" aria-label="Pause" onClick={togglePause}><Pause size={18}/></button>
      </div>
    </header>}

    {screen === 'playing' && <>
      <div className="hud-bottom-left"><div className="objective-label">CAMPUS DISCOVERY · {discovered.length}/{LANDMARKS.length}</div><b>{discovered.length === LANDMARKS.length ? 'Campus explorer complete' : 'Discover the campus'}</b><span>{discovered.length === LANDMARKS.length ? 'You have explored every landmark.' : 'Find a landmark and interact to discover it.'}</span><div className="objective-progress"><span style={{ width: `${discovered.length / LANDMARKS.length * 100}%` }} /></div></div>
      <div className="control-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Move</span><kbd>SPACE</kbd><span>Jump</span><kbd>SHIFT</kbd><span>Sprint</span><span className="look-help">E INTERACT · MOUSE DRAG TO LOOK</span></div><div className="look-hint">DRAG TO LOOK</div>
      <div className="joystick-wrap"><div ref={joystick} className="joystick" onPointerDown={joyStart} onPointerMove={joyMove} onPointerUp={joyEnd} onPointerCancel={joyEnd}><div className="joystick-knob" style={{ transform: `translate(${move.x * 34}px, ${move.y * 34}px)` }}/></div><span>MOVE</span></div>
      {zone === 'subway' ? (canOrderSubway && !subwayOrdered ? <button className="interact-button" onClick={interact}><span> E </span> ORDER AT THE COUNTER</button> : canExitSubway ? <button className="interact-button" onClick={interact}><span> E </span> EXIT TO CAMPUS</button> : <div className="academic-status">{subwayOrdered ? 'STALL ORDER SAVED' : 'WALK TO THE ORDER COUNTER'}</div>) : zone === 'auditorium' ? (canAttendEvent && !eventAttended ? <button className="interact-button" onClick={interact}><span> E </span> ATTEND CAMPUS EVENT</button> : canExitAuditorium ? <button className="interact-button" onClick={interact}><span> E </span> EXIT TO CAMPUS</button> : <div className="academic-status">{eventAttended ? 'EVENT ATTENDANCE RECORDED' : 'MOVE TOWARD THE SEATING AREA'}</div>) : zone === 'cafeteria' ? (canClaimMeal && !mealClaimedToday ? <button className="interact-button" onClick={interact}><span> E </span> CLAIM DAILY CAMPUS MEAL</button> : canExitCafeteria ? <button className="interact-button" onClick={interact}><span> E </span> EXIT TO CAMPUS</button> : <div className="academic-status">{mealClaimedToday ? 'DAILY MEAL ALREADY CLAIMED' : 'VISIT THE FOOD COUNTER'}</div>) : zone === 'academic' ? (canAttendClass && !attendanceComplete ? <button className="interact-button" onClick={interact}><span> E </span> START COMPUTER LAB SESSION</button> : canExitAcademic ? <button className="interact-button" onClick={interact}><span> E </span> EXIT TO CAMPUS</button> : <div className="academic-status">{attendanceComplete ? 'LAB SESSION RECORDED' : 'FIND A COMPUTER WORKSTATION'}</div>) : zone === 'library' ? (studyActive ? <div className="study-status"><span>FOCUS SESSION</span><b>00:{String(studySeconds).padStart(2, '0')}</b><button onClick={() => setStudyActive(false)}>CANCEL</button></div> : canStudyLibrary ? <button className="interact-button" onClick={interact}><span> E </span> START 20-SECOND STUDY SPRINT</button> : canExitLibrary ? <button className="interact-button" onClick={interact}><span> E </span> EXIT TO CAMPUS</button> : null) : (nearby && <button className="interact-button" onClick={interact}><span> E </span> {nearby.id === 'library' ? 'ENTER CENTRAL LIBRARY' : nearby.id === 'cafeteria' ? 'ENTER CAMPUS CAFETERIA' : nearby.id === 'auditorium' ? 'ENTER GLA AUDITORIUM' : nearby.id === 'academic' ? 'ENTER ACADEMIC BLOCK' : nearby.id === 'subway' ? 'ENTER GD SUBWAY' : `EXPLORE ${nearby.name.toUpperCase()}`}</button>)}
      {discoveryMessage && <div className="discovery-toast"><span>✦</span>{discoveryMessage}</div>}
      {zone === 'subway' && <div className="study-counter">SUBWAY ORDER <b>{subwayOrdered ? 'DONE' : 'OPEN'}</b></div>}
      {zone === 'cafeteria' && <div className="study-counter">MEAL TOKENS <b>{mealTokens}</b></div>}
      {zone === 'academic' && <div className="study-counter">CLASS ATTENDANCE <b>{attendanceComplete ? '1/1' : '0/1'}</b></div>}
      {zone === 'library' && <div className="study-counter">STUDY SESSIONS <b>{studySessions}</b></div>}
      <button className="mobile-jump" aria-label="Jump" onPointerDown={event => { event.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })) }} onPointerUp={() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', bubbles: true }))} onPointerCancel={() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', bubbles: true }))}>JUMP</button>
      {showMap && <div className="map-panel"><div className="map-heading"><b>CAMPUS MAP</b><button aria-label="Close map" onClick={() => setShowMap(false)}><X size={16}/></button></div><div className="map-art"><div className="map-road road-a"/><div className="map-road road-b"/><div className={`map-building map-library ${discovered.includes('library') ? 'is-discovered' : ''}`}>LIBRARY</div><div className={`map-building map-hall ${discovered.includes('academic') ? 'is-discovered' : ''}`}>ACADEMIC<br/>BLOCK</div><div className={`map-building map-admin ${discovered.includes('admin') ? 'is-discovered' : ''}`}>ADMIN<br/>BLOCK</div><div className={`map-building map-cafe ${discovered.includes('cafeteria') ? 'is-discovered' : ''}`}>CAFÉ</div><div className={`map-building map-auditorium ${discovered.includes('auditorium') ? 'is-discovered' : ''}`}>AUDITORIUM</div><div className={`map-building map-plaza ${discovered.includes('plaza') ? 'is-discovered' : ''}`}>PLAZA</div><div className={`map-building map-sports ${discovered.includes('sports') ? 'is-discovered' : ''}`}>SPORTS<br/>ARENA</div><div className={`map-building map-subway ${discovered.includes('subway') ? 'is-discovered' : ''}`}>GD<br/>SUBWAY</div><div className="map-player" style={{ left: `${mapPosition.x}%`, top: `${mapPosition.y}%` }}>●</div></div><small>{discovered.length}/{LANDMARKS.length} locations discovered · Progress saved on this device.</small></div>}
    </>}
    {screen === 'paused' && <div className="pause-overlay"><div className="pause-card"><div className="pause-kicker">GLAVERSE / PAUSED</div><h2>Take a moment.</h2><p>Your campus is waiting.</p><button className="primary-btn" onClick={togglePause}><Play size={16} fill="currentColor"/> Resume exploring</button><button className="secondary-btn" onClick={() => setScreen('intro')}>Return to title</button><div className="pause-settings"><span>GRAPHICS</span><button onClick={() => setQuality(value => value === 'balanced' ? 'performance' : 'balanced')}>{quality === 'balanced' ? 'BALANCED' : 'PERFORMANCE'}</button></div><div className="pause-settings"><span>SOUND</span><button onClick={() => setMuted(value => { const next = !value; try { window.localStorage.setItem('glaverse-muted', String(next)) } catch { /* storage can be unavailable */ } return next })}>{muted ? 'MUTED' : 'ON'}</button></div></div></div>}
    <div className="build-tag">GLAVERSE <span>EARLY ACCESS</span></div>
  </main>
}