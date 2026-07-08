import { useState, useRef, useCallback, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Sky, Html, useGLTF, Clone } from '@react-three/drei'
import * as THREE from 'three'

// Preload all models (lazy — only fetched when 3D tab opened)
useGLTF.preload('/models/tree.glb')
useGLTF.preload('/models/house.glb')
useGLTF.preload('/models/hospital.glb')
useGLTF.preload('/models/school.glb')
useGLTF.preload('/models/mosque.glb')
useGLTF.preload('/models/lamp.glb')

// ─── Constants ──────────────────────────────────────────────────
const STATUS_COLOR = {
  available: '#22c55e', booked: '#f59e0b', sold: '#ef4444', reserved: '#94a3b8',
}
const TYPE_COLOR = {
  park: '#86efac', mosque: '#5eead4', road: '#9ca3af',
  residential: '#bfdbfe', commercial: '#fde68a', semi_commercial: '#d8b4fe', reserved: '#e2e8f0',
}

// Road width in world units (each cell = 1 unit)
const ROAD_WIDTH_MAP = { 1: 0.35, 2: 0.65, 3: 0.90, 4: 1.10 }

const OBJECT_TYPES = [
  { id: 'road',     label: 'Road',     icon: '🛣️',  group: 'road' },
  { id: 'path',     label: 'Footpath', icon: '⋯',   group: 'road' },
  { id: 'house',    label: 'House',    icon: '🏠',  group: 'build' },
  { id: 'mosque',   label: 'Mosque',   icon: '🕌',  group: 'build' },
  { id: 'hospital', label: 'Hospital', icon: '🏥',  group: 'build' },
  { id: 'school',   label: 'School',   icon: '🏫',  group: 'build' },
  { id: 'park',     label: 'Park',     icon: '🌿',  group: 'nature' },
  { id: 'tree',     label: 'Tree',     icon: '🌳',  group: 'nature' },
  { id: 'lamp',     label: 'Lamp',     icon: '💡',  group: 'nature' },
]

// ─── GLTF model loader — auto-fits model into targetSize world units ─
function GLTFModel({ path, position, targetSize = 0.85, rotation = [0, 0, 0], colorOverride, yOffset = 0 }) {
  const { scene } = useGLTF(path)
  const ref = useRef()

  // Clone scene so each instance is independent
  const cloned = scene.clone(true)

  // Apply color override to all meshes
  if (colorOverride) {
    cloned.traverse(node => {
      if (node.isMesh && node.material) {
        node.material = node.material.clone()
        node.material.color = new THREE.Color(colorOverride)
      }
    })
  }

  // Compute bounding box and auto-scale to targetSize
  const box = new THREE.Box3().setFromObject(cloned)
  const size = new THREE.Vector3()
  box.getSize(size)
  const maxDim = Math.max(size.x, size.y, size.z)
  const autoScale = maxDim > 0 ? targetSize / maxDim : 1

  // Lift model so its bottom sits on y=0
  const bottom = box.min.y * autoScale
  const liftY = -bottom + yOffset

  return (
    <primitive
      ref={ref}
      object={cloned}
      position={[position[0], position[1] + liftY, position[2]]}
      scale={[autoScale, autoScale, autoScale]}
      rotation={rotation}
      castShadow
      receiveShadow
    />
  )
}

// ─── GLTF Buildings ───────────────────────────────────────────────
function Tree({ position }) {
  return (
    <GLTFModel
      path="/models/tree.glb"
      position={position}
      targetSize={0.95}
      rotation={[0, (Math.floor(position[0] * 7 + position[2] * 3) % 4) * Math.PI / 2, 0]}
    />
  )
}

function House({ position }) {
  return (
    <GLTFModel
      path="/models/house.glb"
      position={position}
      targetSize={0.82}
    />
  )
}

function Mosque({ position }) {
  return (
    <GLTFModel
      path="/models/mosque.glb"
      position={position}
      targetSize={0.90}
    />
  )
}

function Hospital({ position }) {
  return (
    <GLTFModel
      path="/models/hospital.glb"
      position={position}
      targetSize={0.88}
    />
  )
}

function School({ position }) {
  return (
    <GLTFModel
      path="/models/school.glb"
      position={position}
      targetSize={0.86}
    />
  )
}

// ─── Street Lamp (GLTF) ───────────────────────────────────────────
function Lamp({ position }) {
  return (
    <group position={position}>
      <GLTFModel path="/models/lamp.glb" position={[0, 0, 0]} targetSize={0.9} />
      <pointLight position={[0, 0.85, 0]} intensity={0.5} distance={2.5} color="#fef9c3" />
    </group>
  )
}

// ─── Road segment (single or double lane markings) ───────────────
function RoadSegment({ obj }) {
  const { x, z, direction, lanes, width: rawWidth } = obj
  const w = ROAD_WIDTH_MAP[rawWidth] || 0.65
  const isH = direction === 'H'
  const roadColor = '#6b7280'
  const markColor = '#fef08a'
  const pos = [x, 0.02, z]

  // geometry: horizontal road fills X axis, vertical fills Z axis
  const roadW = isH ? 1.02 : w
  const roadD = isH ? w   : 1.02

  return (
    <group position={pos}>
      {/* asphalt slab */}
      <mesh receiveShadow>
        <boxGeometry args={[roadW, 0.04, roadD]} />
        <meshStandardMaterial color={roadColor} roughness={0.95} />
      </mesh>

      {/* double-lane centre line */}
      {lanes === 'double' && (
        <mesh position={[0, 0.021, 0]}>
          <boxGeometry args={isH ? [0.96, 0.001, 0.03] : [0.03, 0.001, 0.96]} />
          <meshStandardMaterial color={markColor} />
        </mesh>
      )}

      {/* single-lane dashed centre (3 dashes) */}
      {lanes === 'single' && [- 0.3, 0, 0.3].map((offset, i) => (
        <mesh key={i} position={isH ? [offset, 0.021, 0] : [0, 0.021, offset]}>
          <boxGeometry args={isH ? [0.18, 0.001, 0.025] : [0.025, 0.001, 0.18]} />
          <meshStandardMaterial color="#ffffff" opacity={0.7} transparent />
        </mesh>
      ))}
    </group>
  )
}

// ─── Footpath ────────────────────────────────────────────────────
function Footpath({ position }) {
  return (
    <mesh position={[position[0], 0.02, position[2]]} receiveShadow>
      <boxGeometry args={[0.95, 0.03, 0.95]} />
      <meshStandardMaterial color="#d1d5db" roughness={0.8} />
    </mesh>
  )
}

function ParkTile({ position }) {
  return (
    <mesh position={[position[0], 0.02, position[2]]} receiveShadow>
      <boxGeometry args={[0.95, 0.03, 0.95]} />
      <meshStandardMaterial color="#86efac" roughness={0.9} />
    </mesh>
  )
}

// ─── Plot tile ───────────────────────────────────────────────────
function PlotTile({ plot, position, onClick, selected }) {
  const [hovered, setHovered] = useState(false)
  const color = plot.plot_type && TYPE_COLOR[plot.plot_type]
    ? TYPE_COLOR[plot.plot_type]
    : STATUS_COLOR[plot.status] || '#bfdbfe'
  return (
    <group position={position}>
      <mesh
        onPointerOver={e => { e.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}
        onClick={e => { e.stopPropagation(); onClick && onClick(plot) }}
        castShadow receiveShadow
      >
        <boxGeometry args={[0.92, 0.18, 0.92]} />
        <meshStandardMaterial
          color={hovered ? '#93c5fd' : color}
          roughness={0.6} metalness={0.1}
          emissive={selected ? '#60a5fa' : '#000000'}
          emissiveIntensity={selected ? 0.25 : 0}
        />
      </mesh>
      {hovered && (
        <Html distanceFactor={12} center style={{ pointerEvents: 'none', zIndex: 10 }}>
          <div style={{ background:'rgba(15,23,42,0.9)', color:'#fff', padding:'6px 10px', borderRadius:8, fontSize:11, whiteSpace:'nowrap' }}>
            <div style={{ fontWeight:700 }}>{plot.plot_number}</div>
            <div style={{ color:'#94a3b8' }}>{plot.plot_type?.replace('_',' ')} · {plot.status}</div>
            {plot.size && <div style={{ color:'#94a3b8' }}>{plot.size} {plot.size_unit}</div>}
          </div>
        </Html>
      )}
    </group>
  )
}

// ─── Placed object dispatcher ────────────────────────────────────
function PlacedObject({ obj }) {
  const pos = [obj.x, 0, obj.z]
  switch (obj.type) {
    case 'road':     return <RoadSegment obj={obj} />
    case 'path':     return <Footpath position={pos} />
    case 'park':     return <ParkTile  position={pos} />
    case 'house':    return <House     position={pos} />
    case 'mosque':   return <Mosque    position={pos} />
    case 'hospital': return <Hospital  position={pos} />
    case 'school':   return <School    position={pos} />
    case 'tree':     return <Tree      position={pos} />
    case 'lamp':     return <Lamp      position={pos} />
    default:         return null
  }
}

// ─── Ground + grid ───────────────────────────────────────────────
function Ground({ size }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
      <planeGeometry args={[size * 2, size * 2]} />
      <meshStandardMaterial color="#d1fae5" roughness={1} />
    </mesh>
  )
}

function GridLines({ cols, rows }) {
  const s = Math.max(cols, rows) + 2
  return <gridHelper args={[s, s, '#94a3b8', '#e2e8f0']} position={[cols / 2 - 0.5, 0.001, rows / 2 - 0.5]} />
}

// ─── Click plane (for road drag + object place) ──────────────────
function ClickPlane({ cols, rows, onPointerDown, onPointerMove, onPointerUp }) {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[cols / 2 - 0.5, 0.06, rows / 2 - 0.5]}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <planeGeometry args={[cols + 6, rows + 6]} />
      <meshStandardMaterial transparent opacity={0} />
    </mesh>
  )
}

// ─── Compass Rose (HTML overlay) ─────────────────────────────────
function CompassRose() {
  return (
    <div style={{
      width:72, height:72,
      background:'rgba(255,255,255,0.92)',
      borderRadius:'50%',
      border:'1.5px solid #e2e8f0',
      boxShadow:'0 2px 12px rgba(0,0,0,0.12)',
      display:'flex', alignItems:'center', justifyContent:'center',
      userSelect:'none', backdropFilter:'blur(4px)',
    }}>
      <svg width="68" height="68" viewBox="0 0 68 68">
        {/* outer ring */}
        <circle cx="34" cy="34" r="32" fill="none" stroke="#e2e8f0" strokeWidth="1"/>
        {/* N needle (red) */}
        <polygon points="34,5 31,34 37,34" fill="#ef4444"/>
        {/* S needle (gray) */}
        <polygon points="34,63 31,34 37,34" fill="#94a3b8"/>
        {/* W needle */}
        <polygon points="5,34 34,31 34,37" fill="#64748b"/>
        {/* E needle */}
        <polygon points="63,34 34,31 34,37" fill="#64748b"/>
        {/* centre dot */}
        <circle cx="34" cy="34" r="4" fill="#1e293b"/>
        {/* labels */}
        <text x="34" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ef4444">N</text>
        <text x="34" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">S</text>
        <text x="10" y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">W</text>
        <text x="58" y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">E</text>
      </svg>
    </div>
  )
}

// ─── Road settings panel ─────────────────────────────────────────
function RoadPanel({ roadDir, setRoadDir, roadLanes, setRoadLanes, roadWidth, setRoadWidth }) {
  return (
    <div style={{
      background:'rgba(255,255,255,0.95)',
      borderRadius:14, border:'1px solid #e2e8f0',
      boxShadow:'0 4px 16px rgba(0,0,0,0.1)',
      padding:'10px 12px', backdropFilter:'blur(6px)',
      minWidth:140, fontSize:11,
    }}>
      <div style={{ fontWeight:700, color:'#1e293b', marginBottom:8, fontSize:12 }}>🛣️ Road Options</div>

      {/* Direction */}
      <div style={{ color:'#64748b', marginBottom:4 }}>Direction</div>
      <div style={{ display:'flex', gap:4, marginBottom:10 }}>
        {[['H','↔ Horizontal'],['V','↕ Vertical']].map(([d, label]) => (
          <button key={d} onClick={() => setRoadDir(d)} style={{
            flex:1, padding:'4px 0', borderRadius:8, border:'none', cursor:'pointer', fontSize:10,
            fontWeight:600, transition:'all .15s',
            background: roadDir===d ? '#0ea5e9' : '#f1f5f9',
            color: roadDir===d ? '#fff' : '#475569',
          }}>{label}</button>
        ))}
      </div>

      {/* Lanes */}
      <div style={{ color:'#64748b', marginBottom:4 }}>Lane Type</div>
      <div style={{ display:'flex', gap:4, marginBottom:10 }}>
        {[['single','Single'],['double','Double']].map(([l, label]) => (
          <button key={l} onClick={() => setRoadLanes(l)} style={{
            flex:1, padding:'4px 0', borderRadius:8, border:'none', cursor:'pointer', fontSize:10,
            fontWeight:600, transition:'all .15s',
            background: roadLanes===l ? '#8b5cf6' : '#f1f5f9',
            color: roadLanes===l ? '#fff' : '#475569',
          }}>{label}</button>
        ))}
      </div>

      {/* Width */}
      <div style={{ color:'#64748b', marginBottom:4 }}>Width (lanes)</div>
      <div style={{ display:'flex', gap:3 }}>
        {[1,2,3,4].map(w => (
          <button key={w} onClick={() => setRoadWidth(w)} style={{
            flex:1, padding:'4px 0', borderRadius:8, border:'none', cursor:'pointer', fontSize:11,
            fontWeight:700, transition:'all .15s',
            background: roadWidth===w ? '#f97316' : '#f1f5f9',
            color: roadWidth===w ? '#fff' : '#475569',
          }}>{w}</button>
        ))}
      </div>
      <div style={{ color:'#94a3b8', marginTop:6, fontSize:10 }}>
        Drag on grid to draw road
      </div>
    </div>
  )
}

// ─── Cells between two points (Bresenham line) ───────────────────
function lineCells(x0, z0, x1, z1) {
  const cells = []
  let dx = Math.abs(x1 - x0), dz = Math.abs(z1 - z0)
  let sx = x0 < x1 ? 1 : -1, sz = z0 < z1 ? 1 : -1
  let err = dx - dz
  let cx = x0, cz = z0
  while (true) {
    cells.push([cx, cz])
    if (cx === x1 && cz === z1) break
    let e2 = 2 * err
    if (e2 > -dz) { err -= dz; cx += sx }
    if (e2 < dx)  { err += dx; cz += sz }
  }
  return cells
}

// ─── Auto-tree border ────────────────────────────────────────────
function autoTrees(cols, rows) {
  const trees = []
  for (let x = 0; x < cols; x++) {
    trees.push({ type:'tree', x, z:-1 })
    trees.push({ type:'tree', x, z:rows })
  }
  for (let z = 0; z < rows; z++) {
    trees.push({ type:'tree', x:-1, z })
    trees.push({ type:'tree', x:cols, z })
  }
  return trees
}

// ─── Scene ───────────────────────────────────────────────────────
function Scene({ plots, cols, rows, placedObjects, editMode, selectedTool,
  onPointerDown, onPointerMove, onPointerUp, selectedPlot, onPlotClick, orbitRef }) {
  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[cols, 10, rows]} intensity={1.2} castShadow shadow-mapSize={[2048, 2048]} />
      <Sky sunPosition={[100, 20, 100]} />
      <Ground size={Math.max(cols, rows) + 6} />
      <GridLines cols={cols} rows={rows} />

      {plots.map((plot, i) => (
        <PlotTile
          key={plot.id}
          plot={plot}
          position={[i % cols, 0.09, Math.floor(i / cols)]}
          selected={selectedPlot?.id === plot.id}
          onClick={onPlotClick}
        />
      ))}

      {placedObjects.map((obj, i) => <PlacedObject key={i} obj={obj} />)}

      {editMode && (
        <ClickPlane
          cols={cols} rows={rows}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        />
      )}

      <OrbitControls
        ref={orbitRef}
        enableDamping dampingFactor={0.05}
        minDistance={3} maxDistance={80}
        maxPolarAngle={Math.PI / 2.1}
        target={[cols / 2, 0, rows / 2]}
      />
    </>
  )
}

// ─── Main ────────────────────────────────────────────────────────
export default function PlotMap3D({ plots = [], projectId }) {
  const STORAGE_KEY = `plot3d_v2_${projectId}`
  const cols = Math.ceil(Math.sqrt(plots.length)) || 10
  const rows = Math.ceil(plots.length / cols) || 10

  const [placedObjects, setPlacedObjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
  })
  const [selectedTool, setSelectedTool] = useState('road')
  const [editMode, setEditMode]     = useState(false)
  const [selectedPlot, setSelectedPlot] = useState(null)
  const [showLegend, setShowLegend] = useState(true)

  // Road-specific state
  const [roadDir, setRoadDir]     = useState('H')
  const [roadLanes, setRoadLanes] = useState('single')
  const [roadWidth, setRoadWidth] = useState(2)

  // Drag state for road drawing
  const dragStart = useRef(null)
  const isDragging = useRef(false)
  const orbitRef = useRef()

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(placedObjects))
  }, [placedObjects, STORAGE_KEY])

  // world point → grid cell
  const pointToCell = (point) => ({
    x: Math.round(point.x),
    z: Math.round(point.z),
  })

  const handlePointerDown = useCallback((e) => {
    e.stopPropagation()
    if (!editMode) return
    const cell = pointToCell(e.point)
    dragStart.current = cell
    isDragging.current = false
    // disable orbit while drawing road
    if (selectedTool === 'road' && orbitRef.current) orbitRef.current.enabled = false
  }, [editMode, selectedTool])

  const handlePointerMove = useCallback((e) => {
    if (!dragStart.current) return
    isDragging.current = true
  }, [])

  const handlePointerUp = useCallback((e) => {
    e.stopPropagation()
    if (orbitRef.current) orbitRef.current.enabled = true
    if (!editMode || !dragStart.current) { dragStart.current = null; return }

    const end = pointToCell(e.point)
    const start = dragStart.current
    dragStart.current = null

    if (selectedTool === 'road') {
      // Build road segments along drag path
      const cells = isDragging.current
        ? lineCells(start.x, start.z, end.x, end.z)
        : [[start.x, start.z]]

      setPlacedObjects(prev => {
        const map = new Map(prev.map((o, i) => [`${o.x},${o.z}`, i]))
        const next = [...prev]
        for (const [cx, cz] of cells) {
          const key = `${cx},${cz}`
          const obj = { type: 'road', x: cx, z: cz, direction: roadDir, lanes: roadLanes, width: roadWidth }
          if (map.has(key)) { next[map.get(key)] = obj } else { map.set(key, next.length); next.push(obj) }
        }
        return next
      })
    } else {
      // Single-cell place for non-road tools
      setPlacedObjects(prev => {
        const idx = prev.findIndex(o => o.x === start.x && o.z === start.z)
        const obj = { type: selectedTool, x: start.x, z: start.z }
        if (idx !== -1) { const n = [...prev]; n[idx] = obj; return n }
        return [...prev, obj]
      })
    }
    isDragging.current = false
  }, [editMode, selectedTool, roadDir, roadLanes, roadWidth])

  const handlePlotClick = useCallback((plot) => {
    setSelectedPlot(prev => prev?.id === plot.id ? null : plot)
  }, [])

  const clearAll = () => { if (window.confirm('Clear all placed objects?')) setPlacedObjects([]) }

  const addAutoTrees = () => {
    const trees = autoTrees(cols, rows)
    setPlacedObjects(prev => {
      const existing = new Set(prev.map(o => `${o.x},${o.z}`))
      return [...prev, ...trees.filter(t => !existing.has(`${t.x},${t.z}`))]
    })
  }

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-gray-200" style={{ height: 600 }}>
      {/* Canvas fills the container */}
      <Canvas
        shadows
        camera={{ position: [cols / 2, cols * 0.9, rows + cols * 0.65], fov: 50 }}
        style={{ position:'absolute', inset:0, background: 'linear-gradient(to bottom,#bfdbfe 0%,#dbeafe 55%,#eff6ff 100%)' }}
      >
        <Suspense fallback={null}>
          <Scene
            plots={plots} cols={cols} rows={rows}
            placedObjects={placedObjects}
            editMode={editMode} selectedTool={selectedTool}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            selectedPlot={selectedPlot}
            onPlotClick={handlePlotClick}
            orbitRef={orbitRef}
          />
        </Suspense>
      </Canvas>

      {/* UI overlay — pointer-events-none on wrapper, auto on each widget */}
      <div style={{ position:'absolute', inset:0, pointerEvents:'none', zIndex:10 }}>

        {/* ── Top toolbar ── */}
        <div style={{ position:'absolute', top:12, left:12, right:12, display:'flex', flexWrap:'wrap', gap:8, alignItems:'flex-start' }}>
          <div style={{ display:'flex', flexWrap:'wrap', gap:6, pointerEvents:'auto' }}>
            <button
              onClick={() => setEditMode(m => !m)}
              style={{
                padding:'6px 12px', borderRadius:10, border:'none', cursor:'pointer',
                fontSize:12, fontWeight:700, boxShadow:'0 2px 8px rgba(0,0,0,0.15)',
                background: editMode ? '#0ea5e9' : 'rgba(255,255,255,0.92)',
                color: editMode ? '#fff' : '#374151',
              }}
            >
              {editMode ? '✏️ Editing ON' : '✏️ Edit Mode'}
            </button>
            {editMode && (<>
              <button onClick={() => setPlacedObjects(p => p.slice(0,-1))} style={{ padding:'6px 12px', borderRadius:10, border:'none', cursor:'pointer', fontSize:12, fontWeight:600, background:'rgba(255,255,255,0.92)', boxShadow:'0 2px 8px rgba(0,0,0,0.12)', color:'#374151' }}>↩ Undo</button>
              <button onClick={addAutoTrees} style={{ padding:'6px 12px', borderRadius:10, border:'none', cursor:'pointer', fontSize:12, fontWeight:600, background:'#16a34a', color:'#fff', boxShadow:'0 2px 8px rgba(0,0,0,0.15)' }}>🌳 Auto Trees</button>
              <button onClick={clearAll}     style={{ padding:'6px 12px', borderRadius:10, border:'none', cursor:'pointer', fontSize:12, fontWeight:600, background:'#dc2626', color:'#fff', boxShadow:'0 2px 8px rgba(0,0,0,0.15)' }}>🗑 Clear All</button>
            </>)}
          </div>
          <button
            onClick={() => setShowLegend(s => !s)}
            style={{ marginLeft:'auto', padding:'6px 12px', borderRadius:10, border:'none', cursor:'pointer', fontSize:12, fontWeight:600, background:'rgba(255,255,255,0.92)', boxShadow:'0 2px 8px rgba(0,0,0,0.12)', color:'#374151', pointerEvents:'auto' }}
          >
            {showLegend ? 'Hide' : 'Show'} Legend
          </button>
        </div>

        {/* ── Object palette — always visible, enabled only in edit mode ── */}
        <div style={{
          position:'absolute', bottom:12, left:'50%', transform:'translateX(-50%)',
          display:'flex', gap:4, flexWrap:'nowrap',
          background:'rgba(255,255,255,0.97)', borderRadius:18,
          boxShadow:'0 4px 24px rgba(0,0,0,0.18)', border:'1px solid #e2e8f0',
          padding:'8px 12px', pointerEvents:'auto',
          opacity: editMode ? 1 : 0.5, transition:'opacity .2s',
        }}>
          {!editMode && (
            <div style={{ position:'absolute', inset:0, cursor:'not-allowed', borderRadius:18 }} onClick={() => setEditMode(true)} title="Click to enter edit mode" />
          )}
          {OBJECT_TYPES.map(t => (
            <button
              key={t.id}
              onClick={() => { setSelectedTool(t.id); if (!editMode) setEditMode(true) }}
              title={t.label}
              style={{
                display:'flex', flexDirection:'column', alignItems:'center', gap:2,
                padding:'6px 8px', borderRadius:10, border:'none', cursor:'pointer',
                background: selectedTool===t.id && editMode ? '#e0f2fe' : 'transparent',
                outline: selectedTool===t.id && editMode ? '2px solid #38bdf8' : 'none',
                color: selectedTool===t.id && editMode ? '#0369a1' : '#4b5563',
                transition:'all .15s',
              }}
            >
              <span style={{ fontSize:20, lineHeight:1 }}>{t.icon}</span>
              <span style={{ fontSize:9, fontWeight:600 }}>{t.label}</span>
            </button>
          ))}
        </div>

        {/* ── Road settings panel ── */}
        {editMode && selectedTool === 'road' && (
          <div style={{ position:'absolute', bottom:100, left:12, pointerEvents:'auto' }}>
            <RoadPanel
              roadDir={roadDir} setRoadDir={setRoadDir}
              roadLanes={roadLanes} setRoadLanes={setRoadLanes}
              roadWidth={roadWidth} setRoadWidth={setRoadWidth}
            />
          </div>
        )}

        {/* ── Compass rose ── */}
        <div style={{ position:'absolute', bottom:100, right:12, pointerEvents:'none' }}>
          <CompassRose />
        </div>

        {/* ── Legend ── */}
        {showLegend && (
          <div style={{
            position:'absolute', top:56, right:12,
            background:'rgba(255,255,255,0.96)', borderRadius:12, border:'1px solid #e2e8f0',
            boxShadow:'0 4px 16px rgba(0,0,0,0.1)', padding:'10px 12px',
            fontSize:11, pointerEvents:'auto',
          }}>
            {Object.entries(STATUS_COLOR).map(([s, c]) => (
              <div key={s} style={{ display:'flex', alignItems:'center', gap:6, marginBottom:5 }}>
                <span style={{ width:12, height:12, borderRadius:3, background:c, display:'inline-block', flexShrink:0 }} />
                <span style={{ color:'#4b5563', textTransform:'capitalize' }}>{s}</span>
              </div>
            ))}
            <div style={{ borderTop:'1px solid #f1f5f9', marginTop:6, paddingTop:6, color:'#94a3b8', fontSize:10 }}>
              🖱 Drag · Scroll · Right-pan
            </div>
          </div>
        )}

        {/* ── Selected plot info ── */}
        {selectedPlot && (
          <div style={{
            position:'absolute', bottom:100, right:12,
            background:'rgba(255,255,255,0.96)', borderRadius:12, border:'1px solid #e2e8f0',
            boxShadow:'0 4px 16px rgba(0,0,0,0.1)', padding:'10px 12px', maxWidth:160,
            fontSize:11, pointerEvents:'auto',
          }}>
            <div style={{ fontWeight:700, color:'#111827', fontSize:14 }}>{selectedPlot.plot_number}</div>
            <div style={{ color:'#6b7280', textTransform:'capitalize', marginTop:2 }}>{selectedPlot.plot_type?.replace('_',' ')}</div>
            <div style={{ marginTop:6 }}>
              <span style={{ padding:'2px 6px', borderRadius:6, color:'#fff', fontSize:11, fontWeight:600, background: STATUS_COLOR[selectedPlot.status] || '#94a3b8' }}>
                {selectedPlot.status}
              </span>
            </div>
            {selectedPlot.size && <div style={{ color:'#94a3b8', marginTop:4 }}>{selectedPlot.size} {selectedPlot.size_unit}</div>}
            <button onClick={() => setSelectedPlot(null)} style={{ marginTop:8, color:'#94a3b8', background:'none', border:'none', cursor:'pointer', fontSize:11 }}>✕ close</button>
          </div>
        )}

        {/* ── Bottom hint ── */}
        {!editMode && (
          <div style={{ position:'absolute', bottom:12, left:12, fontSize:11, color:'rgba(255,255,255,0.85)', background:'rgba(0,0,0,0.28)', borderRadius:8, padding:'4px 10px', backdropFilter:'blur(4px)' }}>
            🖱 Drag to orbit · Scroll zoom · Enable Edit Mode to draw
          </div>
        )}
      </div>
    </div>
  )
}
