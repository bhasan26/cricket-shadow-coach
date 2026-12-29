import { useState } from 'react';
import { NANO_ICONS } from './shotIcons';

import { repConsistency } from './consistency';

function Feedback({ score, message, shotName = '', analysisResult = null, history = [] }) {
  const [showHistory, setShowHistory] = useState(false);
  const scorePercentage = Math.min(100, Math.max(0, score || 0));

  const getScoreColor = (s) => {
    if (s >= 80) return '#00f5a0'; // Electric Mint Green
    if (s >= 60) return '#00e5ff'; // Cyberpunk Blue
    if (s >= 40) return '#ff9f0d'; // Hyper-Neon Amber
    return '#ff3366'; // Neon Pink
  };

  // Low measurement confidence (short delivery window / poor joint tracking):
  // gray out the number so an unreliable score doesn't read as a verdict.
  const isLowConfidence = analysisResult?.confidence === 'low' || analysisResult?.tracking_quality < 60;
  const scoreColor = isLowConfidence ? '#64748b' : getScoreColor(scorePercentage);

  const getScoreLabel = (s) => {
    if (s >= 80) return 'CLOSE MATCH';
    if (s >= 60) return 'BUILDING CONSISTENCY';
    if (s >= 40) return 'KEEP PRACTICING';
    if (s > 0) return 'TRY ANOTHER REP';
    return 'STANDBY';
  };

  const hasDetails = analysisResult && analysisResult.angle_scores && Object.keys(analysisResult.angle_scores).length > 0;
  const isBowling = analysisResult && analysisResult.shot_type === 'bowling_action';
  const isLegalBowling = Boolean(analysisResult?.is_good_shot);
  const jointEntries = hasDetails && !isBowling
    ? Object.entries(analysisResult.angle_scores).filter(([key]) => !key.endsWith('_phase'))
    : [];
  const phaseEntries = hasDetails && !isBowling
    ? Object.entries(analysisResult.angle_scores).filter(([key]) => key.endsWith('_phase'))
    : [];
  const [shareLabel, setShareLabel] = useState('Share');

  const handleShare = async () => {
    const drill = shotName || 'cricket shot';
    const text = `My ${drill} technique match was ${scorePercentage}/100 with Cricket Shadow Coach! 🏏`;
    const shareData = { title: 'Cricket Shadow Coach', text, url: 'https://cricketcoach.online' };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${text} ${shareData.url}`);
        setShareLabel('Copied!');
        setTimeout(() => setShareLabel('Share'), 2000);
      }
    } catch {
      /* user cancelled or share unavailable — ignore */
    }
  };

  const formatJointName = (name) => {
    return name
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Calculate history aggregates separately for batting and bowling so
  // bowling legality checks don't pollute batting technique averages.
  const totalDrills = history.length;
  const battingHistory = history.filter((h) => h.key !== 'bowling_action');
  const bowlingHistory = history.filter((h) => h.key === 'bowling_action');
  const avgBattingScore = battingHistory.length > 0
    ? Math.round(battingHistory.reduce((acc, h) => acc + h.score, 0) / battingHistory.length)
    : null;
  const bowlingLegalRate = bowlingHistory.length > 0
    ? Math.round((bowlingHistory.filter((h) => h.isLegal).length / bowlingHistory.length) * 100)
    : null;
  // Repeatability of the drill just performed — null until enough reps of it.
  const consistency = repConsistency(history, analysisResult?.shot_type || history[0]?.key);

  return (
    <div>
      <h3 style={{
        margin: '0 0 18px', fontSize: '0.9rem',
        textTransform: 'uppercase', letterSpacing: '2px',
        color: '#f8fafc', fontWeight: 800,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span>Telemetry Diagnostics</span>
        {shotName && (
          <span style={{ 
            textTransform: 'uppercase', 
            fontSize: '0.7rem', 
            color: scoreColor, 
            fontWeight: 900, 
            letterSpacing: '1px',
            background: `${scoreColor}12`,
            padding: '4px 12px',
            borderRadius: '20px',
            border: `1px solid ${scoreColor}25`,
            boxShadow: `0 0 10px ${scoreColor}15`
          }}>
            {shotName}
          </span>
        )}
      </h3>

      {/* Cyberpunk Speedometer Gauge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '22px', marginBottom: '20px' }}>
        <div style={{ position: 'relative', width: '92px', height: '92px', filter: `drop-shadow(0 0 12px ${scoreColor}25)` }}>
          <svg width="92" height="92" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="6.5" />
            <circle
              cx="40" cy="40" r="34" fill="none"
              stroke={scoreColor} strokeWidth="6.5" strokeLinecap="round"
              strokeDasharray={`${(scorePercentage / 100) * 213.6} 213.6`}
              transform="rotate(-90 40 40)"
              style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.1, 0.8, 0.25, 1), stroke 0.3s' }}
            />
          </svg>
          <div className="mono-telemetry" style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.75rem', fontWeight: 900, color: scoreColor,
            textShadow: `0 0 12px ${scoreColor}40`,
          }}>
            {scorePercentage}
          </div>
        </div>
        <div>
          <div style={{ 
            fontSize: '1.05rem', fontWeight: 900, color: scoreColor, marginBottom: '4px',
            letterSpacing: '1.5px', textShadow: `0 0 8px ${scoreColor}15`
          }}>
            {isLowConfidence ? 'RECORD AGAIN' : getScoreLabel(scorePercentage)}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            {isBowling ? 'Indicative movement score' : 'Technique match / 100'}
          </div>
          {isLowConfidence && (
            <div style={{
              marginTop: '6px', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.8px',
              textTransform: 'uppercase', color: '#94a3b8',
              background: 'rgba(148, 163, 184, 0.08)', border: '1px solid rgba(148, 163, 184, 0.25)',
              borderRadius: '20px', padding: '3px 10px', display: 'inline-block',
            }}>
              ⚠ Low confidence — indicative only
            </div>
          )}
        </div>
      </div>

      {analysisResult && !isBowling && (
        <p className="practice-note">A movement comparison with reference strokes. This score is practice guidance; it has not been validated as a measure of playing ability.</p>
      )}

      {/* Cyberpunk feedback message board */}
      <div className="mono-telemetry" style={{
        fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.6,
        padding: '16px', background: 'rgba(8, 14, 27, 0.5)', borderRadius: '16px',
        minHeight: '44px', marginBottom: '18px',
        borderTop: '1px solid rgba(255,255,255,0.03)',
        borderRight: '1px solid rgba(255,255,255,0.03)',
        borderBottom: '1px solid rgba(255,255,255,0.03)',
        borderLeft: `4.5px solid ${scoreColor}`,
        boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.5)',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontWeight: 400
      }}>
        {message || 'Ready for shadow practice. Calibrate your feet in the footprint blueprints and swing.'}
      </div>

      {/* Camera-angle warning (side-on filming makes elbow angles unreliable) */}
      {analysisResult?.camera_angle_warning && (
        <div style={{
          fontSize: '0.78rem', color: '#ff9f0d', lineHeight: 1.5,
          padding: '12px 14px', marginBottom: '14px', borderRadius: '12px',
          background: 'rgba(255, 159, 13, 0.06)', border: '1px solid rgba(255, 159, 13, 0.25)',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" style={{ flexShrink: 0 }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3.75h10.5a2.25 2.25 0 0 1 2.25 2.25v12a2.25 2.25 0 0 1-2.25 2.25H6.75a2.25 2.25 0 0 1-2.25-2.25V6a2.25 2.25 0 0 1 2.25-2.25Zm0 0v16.5m0-13.5h3m-3 3h2.25m-2.25 3h3m-3 3h2.25" />
          </svg>
          <span>{analysisResult.camera_angle_warning}</span>
        </div>
      )}

      {/* Low tracking-quality warning */}
      {analysisResult && typeof analysisResult.tracking_quality === 'number' && analysisResult.tracking_quality < 60 && (
        <div style={{
          fontSize: '0.78rem', color: '#ff3366', lineHeight: 1.5,
          padding: '12px 14px', marginBottom: '14px', borderRadius: '12px',
          background: 'rgba(255, 51, 102, 0.06)', border: '1px solid rgba(255, 51, 102, 0.25)',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" style={{ flexShrink: 0 }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9.303 3.376c.866 1.5-.217 3.374-1.948 3.374H4.645c-1.73 0-2.813-1.874-1.948-3.374L9.75 3.378c.866-1.5 3.032-1.5 3.898 0l7.655 12.748ZM12 15.75h.007v.008H12v-.008Z" />
          </svg>
          <span>Low tracking quality ({Math.round(analysisResult.tracking_quality)}%). Stand fully in frame with good lighting for a reliable score.</span>
        </div>
      )}

      {/* Indicative-screen disclaimer for the bowling legality check */}
      {analysisResult?.disclaimer && (
        <div style={{
          fontSize: '0.72rem', color: '#94a3b8', lineHeight: 1.5, fontStyle: 'italic',
          padding: '12px 14px', marginBottom: '14px', borderRadius: '12px',
          background: 'rgba(8, 14, 27, 0.5)', border: '1px solid rgba(255,255,255,0.05)',
        }}>
          ⓘ {analysisResult.disclaimer}
        </div>
      )}

      {/* Share result — appears once a drill has been analysed */}
      {hasDetails && !isLowConfidence && (
        <button
          onClick={handleShare}
          style={{
            width: '100%', minHeight: '44px', padding: '12px 14px', borderRadius: '12px',
            background: 'rgba(0, 229, 255, 0.06)', border: '1px solid rgba(0, 229, 255, 0.25)',
            color: '#00e5ff', fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer',
            textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          {shareLabel}
        </button>
      )}

      {/* DETAILED DRILL ANALYSIS REPORT CARD */}
      {hasDetails && !showHistory && (
        <div style={{
          marginTop: '18px', padding: '20px', borderRadius: '16px',
          background: 'rgba(8, 14, 27, 0.45)', border: '1px solid rgba(255,255,255,0.04)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}>
          {isBowling ? (
            <div>
              <h4 style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#94a3b8', marginBottom: '14px', fontWeight: 800 }}>
                ICC Regulation Audit
              </h4>
              
              <div className="mono-telemetry" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <span style={{ color: '#64748b' }}>Elbow Extension:</span>
                  <span style={{ fontWeight: 900, color: isLegalBowling ? '#00f5a0' : '#ff3366', fontSize: '0.98rem' }}>
                    {analysisResult.angle_scores.bowling_arm_extension?.toFixed(1)}°
                  </span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <span style={{ color: '#94a3b8' }}>ICC Regulation Limit:</span>
                  <span style={{ color: '#f8fafc', fontWeight: 700 }}>≤ 15.0°</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <span style={{ color: '#94a3b8' }}>Elbow Bend Range:</span>
                  <span style={{ color: '#f8fafc', fontWeight: 600 }}>
                    {analysisResult.angle_scores.min_elbow_angle?.toFixed(1)}° to {analysisResult.angle_scores.max_elbow_angle?.toFixed(1)}°
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <span style={{ color: '#64748b' }}>Body Lean (Spine):</span>
                  <span style={{ color: '#cbd5e1', fontWeight: 600 }}>
                    {analysisResult.angle_scores.spine_tilt?.toFixed(1)}°
                  </span>
                </div>
              </div>
              
              <div style={{
                marginTop: '16px', padding: '12px', borderRadius: '12px',
                background: isLegalBowling ? 'rgba(0, 245, 160, 0.08)' : 'rgba(255, 51, 102, 0.08)',
                border: isLegalBowling ? '1px solid rgba(0, 245, 160, 0.2)' : '1px solid rgba(255, 51, 102, 0.2)',
                textAlign: 'center', fontSize: '0.78rem', fontWeight: 900,
                color: isLegalBowling ? '#00f5a0' : '#ff3366', letterSpacing: '1.2px', textTransform: 'uppercase',
                boxShadow: isLegalBowling ? '0 0 15px rgba(0,245,160,0.08)' : '0 0 15px rgba(255,51,102,0.08)'
              }}>
                {isLegalBowling ? '✓ WITHIN 15° GUIDELINE (INDICATIVE)' : '✗ EXCEEDS 15° GUIDELINE (INDICATIVE)'}
              </div>
            </div>
          ) : (
            <div>
              {jointEntries.length > 0 && (
                <>
                  <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#cbd5e1', marginBottom: '14px', fontWeight: 800 }}>
                    Joint Movement Match
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {jointEntries.map(([joint, val]) => {
                      const jointScore = Math.round(val);
                      const jointColor = getScoreColor(jointScore);
                      return (
                        <div key={joint} style={{ fontSize: '0.82rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <span style={{ color: '#cbd5e1', fontWeight: 500 }}>{formatJointName(joint)}</span>
                            <span className="mono-telemetry" style={{ color: jointColor, fontWeight: 800 }}>{jointScore}%</span>
                          </div>
                          <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.02)', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${jointScore}%`, backgroundColor: jointColor, borderRadius: '3px', boxShadow: `0 0 8px ${jointColor}30` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
              {phaseEntries.length > 0 && (
                <div style={{ marginTop: jointEntries.length > 0 ? '18px' : 0 }}>
                  <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#cbd5e1', marginBottom: '14px', fontWeight: 800 }}>
                    Swing Phase Match
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {phaseEntries.map(([phase, val]) => {
                      const phaseScore = Math.round(val);
                      const phaseColor = getScoreColor(phaseScore);
                      return (
                        <div key={phase} style={{ fontSize: '0.82rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <span style={{ color: '#cbd5e1', fontWeight: 500 }}>{formatJointName(phase.replace(/_phase$/, ''))}</span>
                            <span className="mono-telemetry" style={{ color: phaseColor, fontWeight: 800 }}>{phaseScore}%</span>
                          </div>
                          <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.02)', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${phaseScore}%`, backgroundColor: phaseColor, borderRadius: '3px', boxShadow: `0 0 8px ${phaseColor}30` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* COLLAPSIBLE SESSION HISTORY METRICS DRAWER */}
      {showHistory && (
        <div style={{
          marginTop: '18px', padding: '18px', borderRadius: '16px',
          background: 'rgba(8, 14, 27, 0.45)', border: '1px solid rgba(255,255,255,0.04)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}>
          <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#ff9f0d', marginBottom: '14px', fontWeight: 800 }}>
            Practice Session Analytics
          </h4>
          
          {totalDrills > 0 ? (
            <div>
              {/* Aggregates Dashboard Grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr 1fr', 
                gap: '10px', 
                textAlign: 'center', 
                marginBottom: '18px', 
                paddingBottom: '14px', 
                borderBottom: '1px solid rgba(255,255,255,0.04)' 
              }}>
                <div style={{ background: 'rgba(15, 23, 42, 0.35)', padding: '10px 8px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.02)' }}>
                  <div className="mono-telemetry" style={{ fontSize: '1.3rem', fontWeight: 900, color: '#f8fafc' }}>{totalDrills}</div>
                  <div style={{ fontSize: '0.58rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', marginTop: '2px', letterSpacing: '0.5px' }}>Drills</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.35)', padding: '10px 8px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.02)' }}>
                  <div className="mono-telemetry" style={{ fontSize: '1.3rem', fontWeight: 900, color: '#00f5a0' }}>{avgBattingScore == null ? '—' : `${avgBattingScore}%`}</div>
                  <div style={{ fontSize: '0.58rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', marginTop: '2px', letterSpacing: '0.5px' }}>Bat Avg ({battingHistory.length})</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.35)', padding: '10px 8px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.02)' }}>
                  <div className="mono-telemetry" style={{ fontSize: '1.3rem', fontWeight: 900, color: '#ff9f0d' }}>{bowlingLegalRate == null ? '—' : `${bowlingLegalRate}%`}</div>
                  <div style={{ fontSize: '0.58rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', marginTop: '2px', letterSpacing: '0.5px' }}>≤15° ({bowlingHistory.length})</div>
                </div>
              </div>

              {/* Repeatability of the CURRENT drill. Average says how good your
                  best rep looks; this says whether you can reproduce it. */}
              {consistency && (
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'rgba(15, 23, 42, 0.35)', padding: '10px 12px',
                  borderRadius: '12px', border: '1px solid rgba(255,255,255,0.02)',
                  marginBottom: '18px',
                }}>
                  <div style={{ fontSize: '0.58rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Consistency · last {consistency.reps} reps
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700 }}>{consistency.label}</span>
                    <span className="mono-telemetry" style={{ fontSize: '1.1rem', fontWeight: 900, color: '#38bdf8' }}>
                      {consistency.consistency}%
                    </span>
                  </div>
                </div>
              )}
              
              {/* Leaderboard list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }}>
                {history.map((item, idx) => {
                  const itemColor = getScoreColor(item.score);
                  return (
                    <div 
                      key={`${item.timestamp ?? 'legacy'}-${item.key ?? item.name}-${idx}`} 
                      className="glow-hover"
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        fontSize: '0.8rem', 
                        padding: '10px 14px', 
                        background: 'rgba(15, 23, 42, 0.35)', 
                        borderRadius: '12px', 
                        border: '1px solid rgba(255,255,255,0.02)',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <span style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                        {NANO_ICONS[item.key] ? (
                          <img src={NANO_ICONS[item.key]} alt="" style={{ width: '20px', height: '20px', borderRadius: '5px', objectFit: 'cover' }} />
                        ) : (
                          <span style={{ fontSize: '1.25rem' }}>{item.emoji}</span>
                        )}
                        <span>{item.name}</span>
                      </span>
                      <span className="mono-telemetry" style={{ color: itemColor, fontWeight: 900, letterSpacing: '0.5px' }}>
                        {item.score}% {item.isLegal !== undefined && (item.isLegal ? '✓' : '✗')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#64748b', padding: '24px 0' }}>
              No practice logs logged. Stand back in stance to start.
            </div>
          )}
        </div>
      )}

      {/* Symmetrical Diagnostics Toggle Button */}
      {totalDrills > 0 && (
        <button
          onClick={() => setShowHistory(!showHistory)}
          style={{
            marginTop: '14px', width: '100%', padding: '11px 14px', borderRadius: '12px',
            background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)',
            color: '#f8fafc', fontSize: '0.76rem', fontWeight: 800, cursor: 'pointer',
            transition: 'all 0.25s', textTransform: 'uppercase', letterSpacing: '1px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}
          onMouseOver={(e) => { 
            e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
          }}
          onMouseOut={(e) => { 
            e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)';
          }}
        >
          {showHistory ? (
            <>
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
              Back to Active Diagnostics
            </>
          ) : (
            <>
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
              </svg>
              Show Session History Logs
            </>
          )}
        </button>
      )}
    </div>
  );
}

export default Feedback;
