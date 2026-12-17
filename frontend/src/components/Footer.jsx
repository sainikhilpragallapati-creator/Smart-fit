import { Link } from 'react-router-dom';
import SmartFitLogo from './SmartFitLogo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="brand-link" style={{ fontSize: '1rem' }}>
          <SmartFitLogo size={26} />
          <span>SmartFit — Cross-Brand Shirt Size Converter</span>
        </div>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <Link to="/converter">Size Converter</Link>
          <Link to="/brands">Brand Charts</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/auth">Account</Link>
        </div>
        <span>© {new Date().getFullYear()} SmartFit. Precision sizing across global brands.</span>
      </div>
    </footer>
  );
}
