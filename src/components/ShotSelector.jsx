import { unlockMobileAudio } from '../audioCoaching';
import { NANO_ICONS } from '../shotIcons';

// "Choose Shot" drill grid (Step 01 of the live practice flow).
export default function ShotSelector({ availableShots, selectedShot, isRecording, onSelect, className }) {
  return (
    <div className={`cyber-card ${className || ''}`} style={{ padding: '20px' }}>
      <div className="step-header">
        <span className="step-number">01</span>
        <h2>Choose a shot</h2>
      </div>
      <div className="drills-grid">
        {Object.entries(availableShots).map(([key, shot]) => {
          const isSelected = selectedShot === key;
          const isElite = shot.difficulty === 'Elite';
          const isBeginner = shot.difficulty === 'Beginner';
          const badgeStyle = isElite
            ? { background: 'rgba(239, 68, 68, 0.12)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.25)' }
            : isBeginner
              ? { background: 'rgba(34, 197, 94, 0.12)', color: '#4ade80', border: '1px solid rgba(34, 197, 94, 0.25)' }
              : { background: 'rgba(148, 163, 184, 0.1)', color: '#cbd5e1', border: '1px solid rgba(148, 163, 184, 0.2)' };

          return (
            <button
              key={key}
              onClick={() => { unlockMobileAudio(); onSelect(key); }}
              disabled={isRecording}
              className={`shot-card-btn ${isSelected ? 'active' : ''}`}
              style={{ opacity: isRecording ? 0.45 : 1, cursor: isRecording ? 'not-allowed' : 'pointer' }}
            >
              <span style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '40px', height: '40px', borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                overflow: 'hidden', flexShrink: 0,
              }}>
                <img
                  src={NANO_ICONS[key]}
                  alt={shot.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 650, fontSize: '0.9rem', color: isSelected ? '#4ade80' : '#f1f5f9' }}>
                  {shot.name}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '2px', lineHeight: '1.3' }}>
                  {shot.description}
                </div>
              </div>
              <span style={{
                fontSize: '0.68rem', padding: '3px 8px', borderRadius: '6px', fontWeight: 600,
                whiteSpace: 'nowrap', flexShrink: 0, ...badgeStyle,
              }}>
                {shot.difficulty}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
