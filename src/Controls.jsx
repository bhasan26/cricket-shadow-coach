
function Controls({ onStart, onStop, isRecording, isAnalyzing, isReady = true, recordingAllowed = true, setupLocked = false, isRightHanded = true, isBowling = false, onToggleHandedness }) {
  const btnBase = {
    padding: '12px 18px',
    fontSize: '0.88rem',
    fontWeight: 650,
    borderRadius: '10px',
    cursor: isAnalyzing ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.15s ease, opacity 0.15s ease',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  };

  const handBtn = (active) => ({
    flex: 1,
    padding: '9px 10px',
    fontSize: '0.8rem',
    fontWeight: 600,
    borderRadius: '8px',
    cursor: isRecording ? 'not-allowed' : 'pointer',
    border: active ? '1px solid #22c55e' : '1px solid rgba(255, 255, 255, 0.1)',
    background: active ? 'rgba(34, 197, 94, 0.12)' : '#171e29',
    color: active ? '#4ade80' : '#94a3b8',
    transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Batting hand mirrors the reference; bowling arm selects the measured elbow. */}
      {onToggleHandedness && (
        <div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, marginBottom: '6px' }}>
            {isBowling ? 'Bowling arm' : 'Batting hand'}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" aria-pressed={isRightHanded} disabled={isRecording || isAnalyzing || setupLocked} onClick={() => onToggleHandedness(true)} style={handBtn(isRightHanded)}>
              {isBowling ? 'Right Arm' : 'Right-Handed'}
            </button>
            <button type="button" aria-pressed={!isRightHanded} disabled={isRecording || isAnalyzing || setupLocked} onClick={() => onToggleHandedness(false)} style={handBtn(!isRightHanded)}>
              {isBowling ? 'Left Arm' : 'Left-Handed'}
            </button>
          </div>
        </div>
      )}
      {/* Disabled while recording — re-triggering start would silently wipe the
          captured frames; the button doubles as the live-recording status. */}
      <button
        type="button"
        onClick={onStart}
        disabled={!isReady || !recordingAllowed || isAnalyzing || isRecording}
        className={isRecording ? 'btn-warning' : 'btn-primary'}
        style={{
          ...btnBase,
          opacity: isAnalyzing ? 0.5 : 1,
          cursor: (isAnalyzing || isRecording) ? 'not-allowed' : 'pointer',
        }}
      >
        {isRecording ? (
          <>
            <span style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#0b0f19',
              boxShadow: '0 0 10px #0b0f19',
              animation: 'live-record-glow 1s infinite'
            }} />
            Recording Live...
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v13.72c0 .86.94 1.39 1.68.94l10.9-6.86a1.1 1.1 0 0 0 0-1.88L9.68 4.2A1.1 1.1 0 0 0 8 5.14Z" />
            </svg>
            {!recordingAllowed ? 'Continue guided practice above' : isReady ? 'Start Practice' : 'Waiting for tracking…'}
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onStop}
        disabled={isAnalyzing || !isRecording}
        className="btn-danger"
        style={{
          ...btnBase,
          opacity: (!isRecording || isAnalyzing) ? 0.35 : 1,
          cursor: (!isRecording || isAnalyzing) ? 'not-allowed' : 'pointer',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
        Stop & Analyze Action
      </button>
    </div>
  );
}

export default Controls;
