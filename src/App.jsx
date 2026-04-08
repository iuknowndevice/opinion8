import { useState, useEffect, useRef } from "react"
import "./App.css"
import TOPICS from "./data/topics.json"

const TOPIC = TOPICS[0]
const CENTER = 4 // index of neutral (position 5)

function VideoCard({ video, stance, color, isActive }) {
  const videoRef = useRef(null)

  useEffect(() => {
    if (!videoRef.current) return
    if (isActive) videoRef.current.play().catch(() => {})
    else {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
    }
  }, [isActive])

  return (
    <div className="video-card">
      {video.url
        ? <video ref={videoRef} src={video.url} className="video-bg" loop muted playsInline preload="metadata" />
        : <div className="video-placeholder" style={{ "--accent": color }} />
      }
      <div className="video-gradient" />
      <div className="video-ui">
        <div className="ui-bottom">
          <div className="author-row">
            <div className="avatar" style={{ background: color + "33", color }}>
              {video.author[0]}
            </div>
            <div className="author-info">
              <div className="author-name">{video.author}</div>
              <div className="author-handle">{video.handle}</div>
            </div>
          </div>
          <div className="stance-row">
            <span className="stance-pill" style={{ color, borderColor: color + "55", background: color + "15" }}>
              {stance}
            </span>
          </div>
        </div>
        <div className="ui-actions">
          <button className="act-btn">
            <span className="act-icon">↑</span>
            <span className="act-label">{video.likes}</span>
          </button>
          <button className="act-btn">
            <span className="act-icon">💬</span>
            <span className="act-label">{video.comments}</span>
          </button>
          <button className="act-btn">
            <span className="act-icon">↗</span>
            <span className="act-label">Share</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [spectrumIdx, setSpectrumIdx] = useState(CENTER)
  const [videoIdx, setVideoIdx] = useState(0)
  const [isPeeking, setIsPeeking] = useState(false)
  const [activeTab, setActiveTab] = useState("feed")

  const hScrollRef = useRef(null)
  const vScrollRef = useRef(null)
  const isScrollingH = useRef(false)

  const spectrum = TOPIC.spectrum
  const currentSlot = spectrum[spectrumIdx]
  const videos = currentSlot.videos

  // On mount: snap horizontal to center
  useEffect(() => {
    if (hScrollRef.current) {
      hScrollRef.current.scrollTo({ left: CENTER * 390, behavior: "instant" })
    }
  }, [])

  // Edge peek on every spectrum change
  useEffect(() => {
    setIsPeeking(false)
    const t1 = setTimeout(() => setIsPeeking(true), 300)
    const t2 = setTimeout(() => setIsPeeking(false), 1300)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [spectrumIdx])

  // Track horizontal scroll → update spectrumIdx
  const handleHScroll = () => {
    if (!hScrollRef.current) return
    const idx = Math.round(hScrollRef.current.scrollLeft / 390)
    const clamped = Math.max(0, Math.min(spectrum.length - 1, idx))
    if (clamped !== spectrumIdx) {
      setSpectrumIdx(clamped)
      setVideoIdx(0)
      // Reset vertical scroll to top
      if (vScrollRef.current) {
        vScrollRef.current.scrollTo({ top: 0, behavior: "instant" })
      }
    }
  }

  // Track vertical scroll → update videoIdx
  const handleVScroll = () => {
    if (!vScrollRef.current) return
    const idx = Math.round(vScrollRef.current.scrollTop / vScrollRef.current.offsetHeight)
    setVideoIdx(Math.max(0, Math.min(videos.length - 1, idx)))
  }

  const canLeft = spectrumIdx > 0
  const canRight = spectrumIdx < spectrum.length - 1

  return (
    <div className="app">
      <div className="phone">

        {/* Horizontal spectrum scroll — one column per stance */}
        <div className="h-scroll" ref={hScrollRef} onScroll={handleHScroll}>
          {spectrum.map((slot, si) => (
            <div key={si} className="h-column">

              {/* Vertical video scroll within each stance */}
              <div className="v-scroll" ref={si === spectrumIdx ? vScrollRef : null} onScroll={si === spectrumIdx ? handleVScroll : null}>
                {slot.videos.map((video, vi) => (
                  <div key={vi} className="v-slide">
                    <VideoCard
                      video={video}
                      stance={slot.stance}
                      color={slot.color}
                      isActive={si === spectrumIdx && vi === videoIdx}
                    />
                  </div>
                ))}
              </div>

            </div>
          ))}
        </div>

        {/* Edge peeks */}
        {canLeft && (
          <div className={`edge-peek edge-left ${isPeeking ? "peeking" : ""}`}>
            <span className="peek-label">{spectrum[spectrumIdx - 1].stance}</span>
          </div>
        )}
        {canRight && (
          <div className={`edge-peek edge-right ${isPeeking ? "peeking" : ""}`}>
            <span className="peek-label">{spectrum[spectrumIdx + 1].stance}</span>
          </div>
        )}

        {/* Spectrum indicator */}
        <div className="spectrum-bar">
          <span className="spectrum-end">◀</span>
          <div className="spectrum-dots">
            {spectrum.map((slot, di) => (
              <div
                key={di}
                className={`s-dot ${di === spectrumIdx ? "s-dot-active" : ""}`}
                style={di === spectrumIdx ? { background: currentSlot.color } : {}}
              />
            ))}
          </div>
          <span className="spectrum-end">▶</span>
        </div>

        {/* Bottom nav */}
        <div className="bottom-nav">
          <div className={`nav-item ${activeTab === "feed" ? "active" : ""}`} onClick={() => setActiveTab("feed")}>
            <span className="nav-icon">⊞</span>
            <span className="nav-label">Feed</span>
          </div>
          <div className={`nav-item ${activeTab === "explore" ? "active" : ""}`} onClick={() => setActiveTab("explore")}>
            <span className="nav-icon">🔍</span>
            <span className="nav-label">Explore</span>
          </div>
          <div className={`nav-item ${activeTab === "profile" ? "active" : ""}`} onClick={() => setActiveTab("profile")}>
            <span className="nav-icon">👤</span>
            <span className="nav-label">Profile</span>
          </div>
        </div>
      </div>
    </div>
  )
}