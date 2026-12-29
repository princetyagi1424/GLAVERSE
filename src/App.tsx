import { useEffect, useState, type CSSProperties } from 'react'

type Place = { id: string; name: string; category: string; x: number; y: number; color: string; note: string }
const places: Place[] = [
  { id: 'gate', name: 'Main Gate', category: 'Entrance', x: 500, y: 625, color: '#64748b', note: 'Main campus entrance' },
  { id: 'admin', name: 'Admin Block', category: 'Administration', x: 500, y: 520, color: '#64748b', note: 'University administration' },
  { id: 'plaza', name: 'Central Plaza', category: 'Landmark', x: 500, y: 365, color: '#d97706', note: 'Central campus meeting point' },
  { id: 'academic', name: 'Academic Block', category: 'Academic', x: 300, y: 300, color: '#2563eb', note: 'Classrooms and learning spaces' },
  { id: 'library', name: 'Central Library', category: 'Study', x: 700, y: 300, color: '#0d9488', note: 'Library and study area' },
  { id: 'cafeteria', name: 'Cafeteria', category: 'Food', x: 285, y: 470, color: '#ea580c', note: 'Campus food court' },
  { id: 'auditorium', name: 'Auditorium', category: 'Events', x: 715, y: 470, color: '#7c3aed', note: 'Events and gatherings' },
  { id: 'subway', name: 'GD Subway', category: 'Food & Retail', x: 190, y: 190, color: '#db2777', note: 'Campus retail and food hub' },
  { id: 'sports', name: 'Sports Ground', category: 'Sports', x: 830, y: 145, color: '#16a34a', note: 'Outdoor sports area' },
]
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

export default function App() {
  const [selected, setSelected] = useState<Place>(places[2])
  const [player, setPlayer] = useState({ x: 500, y: 390 })
  const [showPlayer, setShowPlayer] = useState(true)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      const moves: Record<string, [number, number]> = {
        arrowup: [0, -12], w: [0, -12], arrowdown: [0, 12], s: [0, 12],
        arrowleft: [-12, 0], a: [-12, 0], arrowright: [12, 0], d: [12, 0],
      }
      if (!moves[key]) return
      event.preventDefault()
      setPlayer(p => ({ x: clamp(p.x + moves[key][0], 55, 945), y: clamp(p.y + moves[key][1], 55, 645) }))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const move = (dx: number, dy: number) => setPlayer(p => ({ x: clamp(p.x + dx, 55, 945), y: clamp(p.y + dy, 55, 645) }))

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="GLAVERSE home"><span className="brand-mark">G</span><span>GLA<span className="brand-light">VERSE</span><small>2D CAMPUS MAP</small></span></a>
      <div className="top-meta"><span className="live-dot" /> CAMPUS OVERVIEW <span className="meta-divider">/</span> MATHURA, UP</div>
    </header>

    <section className="intro">
      <div><p className="eyebrow">YOUR CAMPUS, SIMPLIFIED</p><h1>Explore the <em>campus.</em></h1><p className="subhead">A simple 2D map to find your way around GLA University.</p></div>
      <div className="map-stats"><div><b>09</b><span>LOCATIONS</span></div><div><b>2D</b><span>MAP VIEW</span></div></div>
    </section>

    <section className="workspace">
      <div className="map-panel">
        <div className="map-toolbar"><div><span className="toolbar-dot" /> CAMPUS MAP</div><button className="locate-btn" onClick={() => setPlayer({ x: 500, y: 390 })}>⌖ <span>Reset position</span></button></div>
        <div className="map-viewport">
          <svg className="campus-map" viewBox="0 0 1000 700" role="img" aria-label="Schematic top-down 2D map of GLA University campus">
            <defs>
              <pattern id="grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M 34 0 L 0 0 0 34" fill="none" stroke="#dce5d9" strokeWidth="1"/></pattern>
              <pattern id="grass" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="1" fill="#c9dcc2"/><circle cx="14" cy="13" r="1" fill="#c9dcc2"/></pattern>
            </defs>
            <rect width="1000" height="700" rx="22" fill="#edf3e9"/>
            <rect width="1000" height="700" rx="22" fill="url(#grid)" opacity=".7"/>
            <path d="M0 80 H1000 M0 660 H1000 M65 0 V700 M935 0 V700" stroke="#d7e1d2" strokeWidth="3" fill="none"/>
            <path d="M500 680 V365 M500 365 V110 M500 365 H190 V190 M500 365 H300 V300 M500 365 H700 V300 M500 365 H285 V470 M500 365 H715 V470 M500 365 H830 V145" stroke="#fff" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            <path d="M500 680 V365 M500 365 V110 M500 365 H190 V190 M500 365 H300 V300 M500 365 H700 V300 M500 365 H285 V470 M500 365 H715 V470 M500 365 H830 V145" stroke="#d7d8c9" strokeWidth="2" strokeDasharray="8 10" fill="none"/>
            <rect x="390" y="320" width="220" height="90" rx="24" fill="#dcebd4" stroke="#c5d9bd"/>
            <rect x="390" y="320" width="220" height="90" rx="24" fill="url(#grass)"/>
            <circle cx="500" cy="365" r="28" fill="#f8faf4" stroke="#c3d5bb" strokeWidth="3"/><circle cx="500" cy="365" r="9" fill="#d9a441"/>
            <g fill="#c6d9bf">{Array.from({length:18},(_,i)=><circle key={i} cx={95+(i*137)%810} cy={95+(i*83)%510} r="8"/>)}</g>
            <g fill="#8da77f">{Array.from({length:18},(_,i)=><circle key={i} cx={95+(i*137)%810} cy={95+(i*83)%510} r="3"/>)}</g>
            {places.map(place => <g key={place.id} className="map-place" onClick={() => setSelected(place)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && setSelected(place)}>
              <rect x={place.x-62} y={place.y-27} width="124" height="54" rx="10" fill={selected.id===place.id?'#ffffff':'#f9fbf7'} stroke={selected.id===place.id?place.color:'#cbd5c8'} strokeWidth={selected.id===place.id?3:1.5}/>
              <circle cx={place.x-47} cy={place.y} r="5" fill={place.color}/>
              <text x={place.x-36} y={place.y+4} fontSize="13" fontWeight="700" fill="#26372d">{place.name}</text>
            </g>)}
            {showPlayer && <g className="player-marker" transform={`translate(${player.x} ${player.y})`}><circle r="19" fill="#2563eb" opacity=".16"/><circle r="9" fill="#2563eb" stroke="#fff" strokeWidth="3"/><circle cy="-2" r="2.5" fill="#fff"/></g>}
            <text x="500" y="688" textAnchor="middle" fontSize="11" letterSpacing="3" fill="#7b8978">MAIN ENTRANCE ROAD</text>
            <text x="500" y="48" textAnchor="middle" fontSize="11" letterSpacing="3" fill="#7b8978">NORTH CAMPUS</text>
          </svg>
          <div className="north-indicator">N <span>↑</span></div>
          <div className="map-legend"><span><i className="legend-player"/> YOU</span><span><i className="legend-road"/> PATH</span><span><i className="legend-building"/> LOCATION</span></div>
        </div>
        <div className="map-footer"><span>SCHEMATIC MAP · NOT TO SCALE</span><span>Use WASD / ARROW KEYS TO MOVE</span></div>
      </div>

      <aside className="side-panel">
        <div className="side-heading"><div><p className="eyebrow">CAMPUS DIRECTORY</p><h2>Locations</h2></div><span className="count-pill">09</span></div>
        <div className="place-list">{places.map((place,i)=><button key={place.id} className={`place-row ${selected.id===place.id?'active':''}`} onClick={()=>setSelected(place)}><span className="place-index">{String(i+1).padStart(2,'0')}</span><span className="place-copy"><b>{place.name}</b><small>{place.category}</small></span><span className="place-arrow">↗</span></button>)}</div>
        <div className="selected-card"><span className="selected-kicker">SELECTED LOCATION</span><h3>{selected.name}</h3><p>{selected.note}</p><span className="category-tag" style={{'--tag-color':selected.color} as CSSProperties}>{selected.category}</span></div>
        <div className="player-controls"><div className="control-label"><span>PLAYER MARKER</span><button onClick={()=>setShowPlayer(v=>!v)}>{showPlayer?'HIDE':'SHOW'}</button></div><div className="dpad"><button aria-label="Move up" onClick={()=>move(0,-18)}>↑</button><div><button aria-label="Move left" onClick={()=>move(-18,0)}>←</button><button aria-label="Move down" onClick={()=>move(0,18)}>↓</button><button aria-label="Move right" onClick={()=>move(18,0)}>→</button></div></div></div>
      </aside>
    </section>
    <footer className="footer"><span>GLAVERSE <b>2D</b></span><span>Independent schematic campus map · Built for simple navigation</span></footer>
  </main>
}
