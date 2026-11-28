import React, { useEffect, useRef, useState } from 'react'

const DESTINATIONS = [
  { id: 'chongqing', name: '重庆', short: '重庆', x: 48, y: 65 },
  { id: 'chengdu', name: '四川 · 成都', short: '成都', x: 43, y: 63 },
  { id: 'hefei', name: '安徽 · 合肥', short: '合肥', x: 70, y: 58 },
  { id: 'xian', name: '陕西 · 西安', short: '西安', x: 58, y: 55 },
  { id: 'kunming', name: '云南 · 昆明', short: '昆明', x: 44, y: 79 },
  { id: 'lijiang', name: '云南 · 丽江', short: '丽江', x: 39, y: 75 },
  { id: 'dali', name: '云南 · 大理', short: '大理', x: 37, y: 78 }
]

export default function App() {
  const roomRef = useRef(null)
  const keys = useRef(new Set())
  const [player, setPlayer] = useState({ x: 48, y: 72, facing: 1 })
  const [mapOpen, setMapOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    let frame
    const loop = () => {
      setPlayer(p => {
        let dx = 0
        let dy = 0
        if (keys.current.has('a') || keys.current.has('arrowleft')) dx -= 1
        if (keys.current.has('d') || keys.current.has('arrowright')) dx += 1
        if (keys.current.has('w') || keys.current.has('arrowup')) dy -= 1
        if (keys.current.has('s') || keys.current.has('arrowdown')) dy += 1
        if (!dx && !dy) return p
        const length = Math.hypot(dx, dy) || 1
        return {
          x: Math.max(25, Math.min(75, p.x + dx / length * 0.38)),
          y: Math.max(58, Math.min(88, p.y + dy / length * 0.38)),
          facing: dx ? (dx > 0 ? 1 : -1) : p.facing
        }
      })
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const down = e => {
      const key = e.key.toLowerCase()
      keys.current.add(key)
      if (key === 'e') openMap()
      if (key === 'escape') { setMapOpen(false); setSelected(null) }
    }
    const up = e => keys.current.delete(e.key.toLowerCase())
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  })

  const nearMap = player.x > 35 && player.x < 65 && player.y > 60 && player.y < 78

  function openMap() {
    setMapOpen(true)
    setToast('已打开回忆地图')
  }

  function movePad(dx, dy) {
    setPlayer(p => ({
      x: Math.max(25, Math.min(75, p.x + dx)),
      y: Math.max(58, Math.min(88, p.y + dy)),
      facing: dx ? (dx > 0 ? 1 : -1) : p.facing
    }))
  }

  return (
    <main className="world">
      <div className="room" ref={roomRef}>
        <div className="window-glow" />
        <div className="room-map" role="button" tabIndex="0" aria-label="打开中国地图" onClick={openMap}>
          <span>回忆地图</span>
        </div>

        <img
          className="player"
          src="https://raw.githubusercontent.com/Iris-name/memories/main/assets/player.png"
          alt="主角"
          style={{ left: `${player.x}%`, top: `${player.y}%`, transform: `translate(-50%, -100%) scaleX(${player.facing})` }}
        />

        {(nearMap || toast) && <button className="interact" onClick={openMap}>地图 · E</button>}

        <div className="controls" aria-label="虚拟方向控制">
          <button onPointerDown={() => movePad(-1.8, 0)}>←</button>
          <button onPointerDown={() => movePad(0, -1.8)}>↑</button>
          <button onPointerDown={() => movePad(0, 1.8)}>↓</button>
          <button onPointerDown={() => movePad(1.8, 0)}>→</button>
        </div>

        {toast && <div className="toast">{toast}</div>}
      </div>

      {mapOpen && (
        <div className="map-overlay" role="dialog" aria-modal="true" aria-label="中国回忆地图">
          <button className="close" onClick={() => { setMapOpen(false); setSelected(null) }} aria-label="关闭">×</button>
          <div className="map-shell">
            <img
              className="china-map"
              src="https://raw.githubusercontent.com/Iris-name/memories/main/assets/china-map.jpg"
              alt="中国旅游地图"
            />
            {DESTINATIONS.map(place => (
              <button
                key={place.id}
                className="map-pin"
                style={{ left: `${place.x}%`, top: `${place.y}%` }}
                onClick={() => setSelected(place)}
                aria-label={`进入${place.name}`}
              >
                <span className="pin-dot" />
                <span className="pin-label">{place.short}</span>
              </button>
            ))}
          </div>
          {selected && (
            <div className="place-card">
              <div>
                <small>回忆地点</small>
                <h2>{selected.name}</h2>
                <p>这个场景正在等待你的照片、故事或旅途内容。</p>
              </div>
              <button onClick={() => setToast(`${selected.name} 的回忆场景即将开放`)}>进入场景</button>
            </div>
          )}
        </div>
      )}
    </main>
  )
}
