import { useState, useRef, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';

function clampTime(video, target) {
  if (!Number.isFinite(target) || target < 0) return 0;
  if (video && Number.isFinite(video.duration) && video.duration > 0) {
    return Math.min(target, video.duration);
  }
  return target;
}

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
    const speed = parseFloat(e.target.value);
    setPlaybackRate(speed);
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

  return (
    <>
      <Helmet>
        <title>Video Dashboard — Side-by-Side Cricket Technique Comparison</title>
        <meta name="description" content="Upload and compare your cricket technique against professional footage frame-by-frame with adjustable playback and A/B looping, processed locally in your browser." />
      </Helmet>
      <div className="cyber-card" style={{ padding: '30px', minHeight: '650px', background: 'rgba(15, 23, 42, 0.65)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
        <h2 style={{ color: '#00f5a0', margin: 0, textTransform: 'uppercase', letterSpacing: '2px', fontSize: '1.2rem', fontWeight: 900 }}>
          Advanced Video Dashboard
        </h2>
        <div style={{ background: 'rgba(0, 245, 160, 0.1)', border: '1px solid rgba(0, 245, 160, 0.3)', padding: '6px 16px', borderRadius: '20px', color: '#00f5a0', fontSize: '0.75rem', fontWeight: 800 }}>
          PRO SPLIT-SCREEN ANALYSIS
        </div>
      </div>
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '25px', marginBottom: '25px' }}>
        <div style={{ flex: '1 1 320px', minWidth: 0, background: '#020617', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.05)', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5)' }}>
          <h3 style={{ color: '#cbd5e1', marginBottom: '15px', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            <span style={{ color: '#ff9f0d', marginRight: '8px' }}>●</span> User Execution
          </h3>
          {!userVideo ? (
            <div style={{ 
              width: '100%', aspectRatio: '16/9', border: '2px dashed #334155', borderRadius: '12px', 
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.5)' 
            }}>
              <span style={{ fontSize: '2rem', marginBottom: '10px' }}>📁</span>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '15px' }}>Upload your session video</p>
              <input type="file" accept="video/*" onChange={handleVideoUpload} style={{ color: '#cbd5e1', fontSize: '0.8rem', maxWidth: '100%' }} />
            </div>
          ) : (
            <video 
              ref={userVideoRef} 
              src={userVideo} 
              controls 
              style={{ width: '100%', borderRadius: '10px', boxShadow: '0 8px 25px rgba(0,0,0,0.4)' }} 
              onLoadedMetadata={() => applyPlaybackRate(userVideoRef.current, playbackRate)}
              onPlay={syncPlay} 
              onPause={syncPause}
              onSeeked={syncSeek}
            />
          )}
        </div>
        
        <div style={{ flex: '1 1 320px', minWidth: 0, background: '#020617', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.05)', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5)' }}>
          <h3 style={{ color: '#cbd5e1', marginBottom: '15px', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            <span style={{ color: '#00f5a0', marginRight: '8px' }}>●</span> Pro Model Reference
          </h3>
          {!proVideo ? (
            <div style={{ 
              width: '100%', aspectRatio: '16/9', border: '2px dashed #334155', borderRadius: '12px', 
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.5)' 
            }}>
              <span style={{ fontSize: '2rem', marginBottom: '10px' }}>🏆</span>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '15px' }}>Upload pro reference video</p>
              <input type="file" accept="video/*" onChange={handleProVideoUpload} style={{ color: '#cbd5e1', fontSize: '0.8rem', maxWidth: '100%' }} />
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
              style={{ width: '100%', borderRadius: '10px', boxShadow: '0 8px 25px rgba(0,0,0,0.4)' }} 
              muted
            />
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', background: '#0b0f19', padding: '20px 25px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label htmlFor="playback-rate" style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800 }}>
            Playback Engine
          </label>
          <select id="playback-rate" value={playbackRate} onChange={handleSpeedChange} style={{ 
            background: '#1e293b', color: '#00f5a0', padding: '10px 15px', borderRadius: '8px', 
            border: '1px solid #334155', fontWeight: 700, outline: 'none', cursor: 'pointer' 
          }}>
            <option value={0.25}>0.25x (Super Slow)</option>
            <option value={0.5}>0.50x (Half Speed)</option>
            <option value={0.75}>0.75x (Detail View)</option>
            <option value={1.0}>1.00x (Normal)</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label htmlFor="sync-offset" style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800 }}>
            Pro Sync Offset (s)
          </label>
          <input
            id="sync-offset"
            type="number"
            step="0.1"
            value={syncOffset}
            onChange={handleOffsetChange}
            style={{
              background: '#1e293b', color: '#00f5a0', padding: '10px 12px', borderRadius: '8px',
              border: '1px solid #334155', fontWeight: 700, width: '110px', outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1 1 280px' }}>
          <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800 }}>
            A-B Looping Matrix
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <button onClick={setLoopPointA} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}>
              SET A <span style={{ opacity: 0.6, marginLeft: '4px' }}>[{loopA.toFixed(1)}s]</span>
            </button>
            <button onClick={setLoopPointB} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}>
              SET B <span style={{ opacity: 0.6, marginLeft: '4px' }}>[{loopB.toFixed(1)}s]</span>
            </button>
            <button 
              onClick={() => setIsABLooping(!isABLooping)} 
              className={isABLooping ? 'btn-warning' : 'btn-primary'} 
              style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px', marginLeft: 'auto', minWidth: '130px' }}
            >
              {isABLooping ? '🔄 LOOPING ON' : '⭕ LOOP OFF'}
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

export default VideoDashboard;
