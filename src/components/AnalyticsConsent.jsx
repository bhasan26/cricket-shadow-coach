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
    <div role="region" aria-label="Analytics preferences" className="analytics-consent-bar">
      <p>
        Allow optional usage analytics? Your video and pose data are never sent to analytics.{' '}
        <Link to="/privacy">Privacy</Link>
      </p>
      <div className="analytics-consent-actions">
        <button type="button" className="consent-btn decline" onClick={() => choose('denied')}>
          Decline
        </button>
        <button type="button" className="consent-btn accept" onClick={() => choose('granted')}>
          Accept
        </button>
      </div>
    </div>
  );
}
