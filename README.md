# GLAVERSE

A browser-based 3D campus exploration experience built with React, TypeScript, Vite, Three.js, React Three Fiber and Rapier physics.

## Run locally

- Node.js 22+
- `npm install`
- `npm run dev`
- `npm run build`

## Controls

- WASD / Arrow keys: move relative to the camera
- Mouse drag on the game canvas: orbit the third-person camera
- Shift: sprint
- Space: jump
- Escape: pause / resume
- Mobile: left virtual joystick to move, right-side screen drag to look, Jump button to jump

## Current implementation

- Playable third-person 3D campus blockout
- Physics-backed player capsule, collision geometry and jump input edge handling
- Academic block, library, cafeteria, auditorium, central plaza and a multi-sport outdoor precinct
- Building facade details, windows, entrance canopies and floating location labels
- Campus paths, roads, plaza, benches, planters, trees and streetlights
- Provisional outdoor sports precinct with athletics oval, football pitch, basketball, lawn tennis and volleyball courts
- Instanced tree geometry to reduce repeated-object draw calls
- Live location label and minimap marker tied to player world coordinates
- Pause-safe controls and a mobile-first performance preset
- Explorable Central Library reading hall with enter/exit transitions
- Academic Block classroom interior with a real doorway opening, collision-aware walls, desks and smart board
- One-time class attendance mission with local progress persistence
- Explorable cafeteria food court with counter, seating, daily meal reward and locally saved campus tokens\n- Reference-led auditorium interior blockout with amphitheatre-style tiered seating, front presentation stage, lectern, side windows/blinds and event-attendance interaction
- Timed 20-second library study sprint with locally saved session count
- GitHub Actions TypeScript + Vite production build check

## Performance

The default graphics preset is selected by input type: touch devices start in Performance mode, while pointer devices start in Balanced mode. Performance mode disables realtime shadow maps and lowers pixel ratio / decorative particle counts. Repeated trees use instanced meshes. Further LOD, asset streaming and mobile-device profiling are planned.

## Accuracy note

The campus is currently a GLA-inspired blockout. It is not represented as a surveyed or verified replica of the real GLA University campus. Exact building placement and signage require verified reference material. The sports precinct is a playable visual blockout based on officially listed GLA sports; its exact site coordinates and court arrangement remain unverified. The auditorium interior now follows visual cues in the official GLA Information Brochure 2026, but its exact dimensions, seat count and complete room layout remain provisional pending full walkthrough evidence.

## Roadmap

1. Core playable foundation and controls
2. Campus environment, landmark navigation and interaction polish
3. Missions, campus activities, discoverables and progression
4. Audio, visual polish, accessibility and device QA
5. Optimization, final QA and deployment
