
export default function Footer({ onNavigate }) {
  const goToAbout = (e) => {
    e.preventDefault();
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onNavigate('home');
    setTimeout(() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  return (
    <footer className="courto-footer">
      <div className="footer-blob-container">
        {/* Left Column */}
        <div className="footer-blob-left">
          <h2 className="footer-blob-title">
            COACHING FOR ALL<br />
            LEVELS & FOR ALL AGES
          </h2>
        </div>

        {/* Middle Column */}
        <div className="footer-blob-middle">
          <h4 className="footer-section-title">USEFUL LINKS</h4>
          <div className="footer-pill-links">
            <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>HOME</a>
            <a href="/#about" onClick={goToAbout}>ABOUT US</a>
            <a href="/privacy" onClick={(e) => { e.preventDefault(); onNavigate('privacy'); }}>PRIVACY</a>
            <a href="/terms" onClick={(e) => { e.preventDefault(); onNavigate('terms'); }}>TERMS</a>
            <a href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); }}>CONTACTS</a>
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        <div className="footer-logo">CRICKET<span>COACH</span></div>
        <p className="footer-copyright">Copyright &copy; 2026 CricketCoach by Bilal Hasan. All Rights Reserved</p>
      </div>
    </footer>
  );
}
