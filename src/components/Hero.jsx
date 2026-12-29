// Clean header banner shown above the live/dashboard/progress views.
export default function Hero({ description = 'Stand in front of your camera and play a shot for instant movement feedback.' }) {
  return (
    <header className="hero-banner" style={{
      position: 'relative', overflow: 'hidden',
      display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
      padding: '20px 20px 14px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    }}>
      {/* Subtle stadium backdrop */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'url(/stadium-bg.webp)', backgroundSize: 'cover',
        backgroundPosition: 'center 43%', backgroundRepeat: 'no-repeat',
        opacity: 0.1, filter: 'grayscale(70%) brightness(0.6)',
      }} />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, rgba(11, 14, 20, 0.4) 0%, #0b0e14 100%)',
      }} />

      <h1 style={{
        fontSize: 'clamp(1.35rem, 3.2vw, 1.85rem)', fontWeight: 700,
        letterSpacing: '-0.025em', color: '#f8fafc',
        margin: 0, position: 'relative', zIndex: 2, textAlign: 'center',
      }}>
        Cricket Shadow Coach
      </h1>
      <p className="hero-subtitle" style={{
        color: '#94a3b8', fontSize: '0.9rem', margin: '6px 0 0',
        fontWeight: 400, position: 'relative', zIndex: 2, textAlign: 'center',
        maxWidth: '600px', lineHeight: 1.45,
      }}>
        {description}
      </p>
    </header>
  );
}
