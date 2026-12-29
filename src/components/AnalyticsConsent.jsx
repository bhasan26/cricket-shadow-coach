import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const CONSENT_KEY = 'analytics_consent';
const GA_MEASUREMENT_ID = 'G-HB93ZFYRN7';

function readConsent() {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

function saveConsent(value) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* keep choice for the current page session */
  }
}

function loadGoogleAnalytics() {
  if (typeof document === 'undefined' || document.getElementById('ga-gtag-script')) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);

  const script = document.createElement('script');
  script.id = 'ga-gtag-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

export default function AnalyticsConsent() {
  const [consent, setConsent] = useState(readConsent);

  useEffect(() => {
    if (consent === 'granted') {
      loadGoogleAnalytics();
    }
  }, [consent]);

  if (consent !== null) return null;

  const choose = (value) => {
    saveConsent(value);
    setConsent(value);
  };

  return (
    <div
      role="region"
      aria-label="Analytics preferences"
      style={{
        position: 'fixed',
        bottom: '16px',
        left: '16px',
        right: '16px',
        maxWidth: '520px',
        margin: '0 auto',
        zIndex: 1000,
        padding: '14px 16px',
        borderRadius: '14px',
        background: 'rgba(11, 15, 25, 0.96)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
        color: '#cbd5e1',
        fontSize: '0.8rem',
        lineHeight: 1.45,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
      }}
    >
      <span style={{ flex: '1 1 260px' }}>
        Allow optional analytics to help improve the app? Your video and pose data are never sent to analytics.{' '}
        <Link to="/privacy" style={{ color: '#00f5a0', textDecoration: 'underline' }}>Privacy</Link>
      </span>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          onClick={() => choose('denied')}
          style={{
            padding: '7px 12px', borderRadius: '8px', cursor: 'pointer',
            background: 'transparent', border: '1px solid rgba(255,255,255,0.2)',
            color: '#e2e8f0', fontSize: '0.75rem', fontWeight: 700,
          }}
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose('granted')}
          style={{
            padding: '7px 12px', borderRadius: '8px', cursor: 'pointer',
            background: '#00f5a0', border: 'none',
            color: '#0b0f19', fontSize: '0.75rem', fontWeight: 800,
          }}
        >
          Accept
        </button>
      </div>
    </div>
  );
}
