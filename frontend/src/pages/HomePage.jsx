import { Link } from 'react-router-dom';

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Enter your measurements.',
    description:
      'Input your chest, waist, shoulder, and sleeve measurements in centimeters or inches — or simply enter a shirt size you already wear.',
  },
  {
    step: '2',
    title: 'Select your clothing brands.',
    description:
      'Choose one or multiple brands like Zara, Uniqlo, H&M, Ralph Lauren, Levi’s, Nike, Tommy Hilfiger, and Gap.',
  },
  {
    step: '3',
    title: 'Get your perfect size recommendation.',
    description:
      'Receive ranked size matches with percentage fit scores, per-dimension comfort breakdowns, and tailored fit notes.',
  },
];

const FEATURES = [
  {
    title: 'Dual Conversion Modes',
    description:
      'Convert directly from your body measurements or translate an existing shirt size from a brand already in your wardrobe.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Weighted Fit Scoring',
    description:
      'Our comparison engine weights chest, shoulders, waist, sleeve, and neck proportions to avoid tight shoulders or boxy fits.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 20V10M18 20V4M6 20v-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Fit Preference Tuning',
    description:
      'Switch between Slim, Regular, and Relaxed drape preferences so recommendations reflect how you actually like shirts to wear.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" />
      </svg>
    ),
  },
  {
    title: 'Saved Measurement Profile',
    description:
      'Store your body profile once in your personal dashboard and pre-fill cross-brand checks with a single click.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    title: 'Global Unit Support',
    description:
      'Toggle effortlessly between centimeters (cm) and inches (in) with automatic conversion across every brand chart.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
    ),
  },
  {
    title: 'Fewer Returns, Confident Shopping',
    description:
      'Eliminate guesswork between European slim cuts and American classic sizing before you order online.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeLinecap="round" />
        <path d="M22 4L12 14.01l-3-3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const BRAND_NAMES = [
  'Zara',
  'Uniqlo',
  'H&M',
  'Ralph Lauren',
  "Levi's",
  'Nike',
  'Tommy Hilfiger',
  'Gap',
];

export default function HomePage() {
  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">Cross-Brand Sizing Intelligence</div>
            <h1>Find Your Perfect Fit Across Every Brand.</h1>
            <p className="hero-subtitle">
              SmartFit translates your exact body measurements or a shirt size you already love into
              accurate size recommendations across leading global clothing brands — so every online
              order fits right the first time.
            </p>

            <div className="hero-cta-row">
              <Link to="/converter" className="btn btn-primary btn-lg">
                Find My Size
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <a href="#how-it-works" className="btn btn-secondary btn-lg">
                How It Works
              </a>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>8 Global Brands</strong>
                <span>European, US &amp; Asian cuts</span>
              </div>
              <div className="hero-metric">
                <strong>5 Body Points</strong>
                <span>Chest, waist, shoulder, sleeve, neck</span>
              </div>
              <div className="hero-metric">
                <strong>cm &amp; in</strong>
                <span>Instant unit conversion</span>
              </div>
            </div>
          </div>

          <div className="preview-card" aria-label="Sample Cross-Brand Conversion">
            <div className="preview-header">
              <span className="preview-title">Live Size Translation Example</span>
              <span className="preview-pill">Regular Fit</span>
            </div>

            <div className="preview-source">
              <div>
                <small style={{ color: 'var(--text-muted)', display: 'block' }}>Your Reference</small>
                <strong>Chest 100 cm · Shoulder 46 cm</strong>
              </div>
              <span className="brand-chip" style={{ padding: '5px 12px' }}>
                Zara L
              </span>
            </div>

            <div className="preview-list">
              <div className="preview-row">
                <div className="preview-brand-meta">
                  <strong>Uniqlo</strong>
                  <small>Balanced Modern Cut</small>
                </div>
                <div>
                  <span className="match-tag">97% Match</span>
                  <span className="size-badge">M</span>
                </div>
              </div>

              <div className="preview-row">
                <div className="preview-brand-meta">
                  <strong>Ralph Lauren</strong>
                  <small>American Classic Cut</small>
                </div>
                <div>
                  <span className="match-tag">95% Match</span>
                  <span className="size-badge">M</span>
                </div>
              </div>

              <div className="preview-row">
                <div className="preview-brand-meta">
                  <strong>H&amp;M</strong>
                  <small>Contemporary Regular</small>
                </div>
                <div>
                  <span className="match-tag">96% Match</span>
                  <span className="size-badge">M</span>
                </div>
              </div>

              <div className="preview-row">
                <div className="preview-brand-meta">
                  <strong>Levi&apos;s</strong>
                  <small>Casual Standard Cut</small>
                </div>
                <div>
                  <span className="match-tag">94% Match</span>
                  <span className="size-badge">M</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Three fast steps to eliminate sizing guesswork across every brand in your closet.</p>
          </div>

          <div className="steps-grid">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="step-card">
                <div className="step-number">{item.step}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <h2>Features &amp; Benefits</h2>
            <p>
              Built for shoppers who want tailored confidence without memorizing inconsistent brand
              size charts.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="feature-card">
                <div className="feature-icon">{feat.icon}</div>
                <h3>{feat.title}</h3>
                <p>{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '28px' }}>
            <h2>Supported Shirt Brands</h2>
            <p>Compare standardized garment and body charts across leading global labels.</p>
          </div>

          <div className="brand-strip" style={{ marginBottom: '56px' }}>
            {BRAND_NAMES.map((name) => (
              <span key={name} className="brand-chip">
                {name}
              </span>
            ))}
          </div>

          <div className="cta-banner">
            <h2>Ready to skip the fitting room guesswork?</h2>
            <p>
              Run your first cross-brand shirt comparison in seconds or create a free account to save
              your measurement profile.
            </p>
            <Link to="/converter" className="btn btn-white btn-lg">
              Find My Size Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
