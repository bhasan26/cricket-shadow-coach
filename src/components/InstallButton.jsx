import { useState, useEffect } from 'react';

export default function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(() => {
    // Check if already installed on mount
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    return !isStandalone;
  });
  const [isIOS] = useState(() =>
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !window.MSStream
  );

  useEffect(() => {
    // Listen for the beforeinstallprompt event (Android/Chrome/Edge)
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;

    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;

    if (outcome === 'accepted') {
      setInstallPrompt(null);
      setIsVisible(false);
    }
  };

  const handleIOSInstall = () => {
    alert(
      'To install ShadowCoach on your iPhone:\n\n' +
      '1. Tap the Share button\n' +
      '2. Scroll down and tap "Add to Home Screen"\n' +
      '3. Tap "Add"\n\n' +
      'Your app will be ready to use like a native app!'
    );
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={isIOS ? handleIOSInstall : handleInstall}
      className="install-button"
      title="Install CricketCoach as an app"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 14px',
        fontSize: '0.82rem',
        fontWeight: 600,
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        color: '#e2e8f0',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease, border-color 0.2s ease',
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
      }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
      </svg>
      {isIOS ? 'Install App' : 'Get App'}
    </button>
  );
}
