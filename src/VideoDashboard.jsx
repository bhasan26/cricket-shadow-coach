import { useState, useRef, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';

function clampTime(video, target) {
  if (!Number.isFinite(target) || target < 0) return 0;
  if (video && Number.isFinite(video.duration) && video.duration > 0) {
    return Math.min(target, video.duration);
  }
  return target;
}

const UploadIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 16V4m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </svg>
);

function VideoDashboard() {
  const [userVideo, setUserVideo] = useState(null);
  const [proVideo, setProVideo] = useState(null);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [syncOffset, setSyncOffset] = useState(0);
  const [isABLooping, setIsABLooping] = useState(false);
  const [loopA, setLoopA] = useState(0);
  const [loopB, setLoopB] = useState(0);

  const userVideoRef = useRef(null);
  const proVideoRef = useRef(null);
  const userUrlRef = useRef(null);
  const proUrlRef = useRef(null);

  const replaceObjectUrl = (ref, file, setter) => {
    if (ref.current) URL.revokeObjectURL(ref.current);
    const url = URL.createObjectURL(file);
    ref.current = url;
    setter(url);
  };

  useEffect(() => () => {
    if (userUrlRef.current) URL.revokeObjectURL(userUrlRef.current);
    if (proUrlRef.current) URL.revokeObjectURL(proUrlRef.current);
  }, []);

  const applyPlaybackRate = useCallback((video, rate) => {
    if (video) video.playbackRate = rate;
  }, []);

  useEffect(() => {
    applyPlaybackRate(userVideoRef.current, playbackRate);
    applyPlaybackRate(proVideoRef.current, playbackRate);
  }, [playbackRate, userVideo, proVideo, applyPlaybackRate]);

  const syncProToUser = useCallback((userTime) => {
    const pro = proVideoRef.current;
    if (!pro || !proVideo) return;
    pro.currentTime = clampTime(pro, userTime + syncOffset);
  }, [proVideo, syncOffset]);

  const handleVideoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsABLooping(false);
      setLoopA(0);
      setLoopB(0);
      replaceObjectUrl(userUrlRef, file, setUserVideo);
    }
  };

  const handleProVideoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      replaceObjectUrl(proUrlRef, file, setProVideo);
    }
  };

  const handleSpeedChange = (e) => {
    setPlaybackRate(parseFloat(e.target.value));
  };

  const handleOffsetChange = (e) => {
    const next = parseFloat(e.target.value);
    const offset = Number.isFinite(next) ? next : 0;
    setSyncOffset(offset);
    const user = userVideoRef.current;
    const pro = proVideoRef.current;
    if (user && pro && proVideo) {
      pro.currentTime = clampTime(pro, user.currentTime + offset);
    }
  };

  const setLoopPointA = () => {
    if (userVideoRef.current) {
      const time = userVideoRef.current.currentTime;
      setLoopA(time);
      if (loopB > time) setIsABLooping(true);
    }
  };

  const setLoopPointB = () => {
    if (userVideoRef.current) {
      const time = userVideoRef.current.currentTime;
      setLoopB(time);
      if (time > loopA) setIsABLooping(true);
    }
  };

  useEffect(() => {
    if (!isABLooping || loopB <= loopA) return;
    const interval = setInterval(() => {
      const user = userVideoRef.current;
      if (user && user.currentTime >= loopB) {
        user.currentTime = loopA;
        syncProToUser(loopA);
      }
    }, 50);
    return () => clearInterval(interval);
  }, [isABLooping, loopA, loopB, syncProToUser]);

  const syncPlay = () => {
    const user = userVideoRef.current;
    const pro = proVideoRef.current;
    if (!pro || !proVideo) return;
    if (user) syncProToUser(user.currentTime);
    pro.play()?.catch(() => {});
  };

  const syncPause = () => {
    if (proVideoRef.current && proVideo) proVideoRef.current.pause();
  };

  const syncSeek = () => {
    if (userVideoRef.current) syncProToUser(userVideoRef.current.currentTime);
  };

  const cardStyle = {
    flex: '1 1 320px',
    minWidth: 0,
    background: '#171e29',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
  };

  const dropzoneStyle = {
    width: '100%',
    aspectRatio: '16/9',
    border: '1px dashed rgba(255, 255, 255, 0.2)',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    background: '#121720',
    color: '#94a3b8',
    padding: '16px',
    textAlign: 'center',
  };

  const inputStyle = {
    background: '#171e29',
    color: '#f1f5f9',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    fontWeight: 500,
    fontSize: '0.85rem',
    outline: 'none',
  };

  const secondaryBtn = {
    padding: '8px 14px',
    fontSize: '0.82rem',
    fontWeight: 600,
    borderRadius: '8px',
    background: '#171e29',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    color: '#e2e8f0',
    cursor: 'pointer',
  };

  return (
    <>
      <Helmet>
        <title>Video Comparison — Cricket Shadow Coach</title>
        <meta name="description" content="Upload and compare your cricket technique against reference footage frame-by-frame with adjustable speed and A/B looping, processed locally in your browser." />
      </Helmet>
      <div className="dashboard-journey">
        <div className="cyber-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 style={{ color: '#f1f5f9', margin: 0, fontSize: '1.15rem', fontWeight: 650, letterSpacing: '-0.01em' }}>
                Video comparison
              </h2>
              <p style={{ color: '#94a3b8', margin: '4px 0 0', fontSize: '0.84rem' }}>
                Compare two clips side by side. Videos stay in your browser and are never uploaded.
              </p>
            </div>
            <span style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              padding: '4px 10px',
              borderRadius: '6px',
              color: '#4ade80',
              fontSize: '0.72rem',
              fontWeight: 600,
            }}>
              Local playback
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div style={cardStyle}>
              <h3 style={{ color: '#f1f5f9', margin: '0 0 12px', fontSize: '0.9rem', fontWeight: 600 }}>
                Your video
              </h3>
              {!userVideo ? (
                <div style={dropzoneStyle}>
                  <UploadIcon />
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>Choose a practice clip from your device</p>
                  <input type="file" accept="video/*" onChange={handleVideoUpload} aria-label="Upload your video" style={{ color: '#cbd5e1', fontSize: '0.8rem', maxWidth: '100%' }} />
                </div>
              ) : (
                <video
                  ref={userVideoRef}
                  src={userVideo}
                  controls
                  style={{ width: '100%', borderRadius: '8px', background: '#070a0f' }}
                  onLoadedMetadata={() => applyPlaybackRate(userVideoRef.current, playbackRate)}
                  onPlay={syncPlay}
                  onPause={syncPause}
                  onSeeked={syncSeek}
                />
              )}
            </div>

            <div style={cardStyle}>
              <h3 style={{ color: '#f1f5f9', margin: '0 0 12px', fontSize: '0.9rem', fontWeight: 600 }}>
                Reference video
              </h3>
              {!proVideo ? (
                <div style={dropzoneStyle}>
                  <UploadIcon />
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>Choose a reference clip to compare against</p>
                  <input type="file" accept="video/*" onChange={handleProVideoUpload} aria-label="Upload reference video" style={{ color: '#cbd5e1', fontSize: '0.8rem', maxWidth: '100%' }} />
                </div>
              ) : (
                <video
                  ref={proVideoRef}
                  src={proVideo}
                  controls
                  onLoadedMetadata={() => {
                    applyPlaybackRate(proVideoRef.current, playbackRate);
                    if (userVideoRef.current) syncProToUser(userVideoRef.current.currentTime);
                  }}
                  style={{ width: '100%', borderRadius: '8px', background: '#070a0f' }}
                  muted
                />
              )}
            </div>
          </div>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px',
            alignItems: 'flex-end',
            background: '#171e29',
            padding: '16px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label htmlFor="playback-rate" style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 500 }}>
                Speed
              </label>
              <select id="playback-rate" value={playbackRate} onChange={handleSpeedChange} style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value={0.25}>0.25× slow</option>
                <option value={0.5}>0.50× half</option>
                <option value={0.75}>0.75×</option>
                <option value={1.0}>1.00× normal</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label htmlFor="sync-offset" style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 500 }}>
                Reference offset (s)
              </label>
              <input
                id="sync-offset"
                type="number"
                step="0.1"
                value={syncOffset}
                onChange={handleOffsetChange}
                style={{ ...inputStyle, width: '120px' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '1 1 280px' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 500 }}>
                Loop range
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <button type="button" onClick={setLoopPointA} style={secondaryBtn}>
                  Set A <span style={{ color: '#94a3b8', marginLeft: '4px', fontVariantNumeric: 'tabular-nums' }}>{loopA.toFixed(1)}s</span>
                </button>
                <button type="button" onClick={setLoopPointB} style={secondaryBtn}>
                  Set B <span style={{ color: '#94a3b8', marginLeft: '4px', fontVariantNumeric: 'tabular-nums' }}>{loopB.toFixed(1)}s</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsABLooping(!isABLooping)}
                  className={isABLooping ? 'btn-primary' : undefined}
                  style={{
                    ...(isABLooping ? { padding: '8px 14px', fontSize: '0.82rem', borderRadius: '8px', cursor: 'pointer' } : secondaryBtn),
                    marginLeft: 'auto',
                  }}
                >
                  {isABLooping ? 'Loop on' : 'Loop off'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default VideoDashboard;
