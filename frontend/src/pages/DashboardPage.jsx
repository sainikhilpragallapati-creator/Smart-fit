import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    unit: 'cm',
    fitPreference: 'regular',
    chest: '',
    waist: '',
    shoulder: '',
    sleeve: '',
    neck: '',
  });
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ savedConversions: 0, supportedBrands: 8, hasMeasurements: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function fetchDashboard() {
    try {
      const data = await apiRequest('/dashboard');
      const p = data.profile || {};
      setProfile({
        unit: p.unit || 'cm',
        fitPreference: p.fitPreference || 'regular',
        chest: p.chest ?? '',
        waist: p.waist ?? '',
        shoulder: p.shoulder ?? '',
        sleeve: p.sleeve ?? '',
        neck: p.neck ?? '',
      });
      setHistory(data.history || []);
      setStats(data.stats || { savedConversions: 0, supportedBrands: 8, hasMeasurements: false });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/measurements', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      setNotice('Your measurement profile has been saved.');
      await fetchDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteHistory(id) {
    setError('');
    try {
      await apiRequest(`/history/${id}`, { method: 'DELETE' });
      setHistory((prev) => prev.filter((item) => item.id !== id));
      setStats((prev) => ({ ...prev, savedConversions: Math.max(0, prev.savedConversions - 1) }));
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 20px' }}>
        <div className="card">Loading your SmartFit dashboard...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p>Manage your saved body measurements and revisit past cross-brand size matches.</p>
        </div>
        <Link to="/converter" className="btn btn-primary">
          Open Size Converter
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Saved Fit Profile</div>
          <div className="stat-value" style={{ color: stats.hasMeasurements ? 'var(--success)' : 'var(--warning)' }}>
            {stats.hasMeasurements ? 'Complete' : 'Incomplete'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Saved Comparisons</div>
          <div className="stat-value">{stats.savedConversions}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Supported Brands</div>
          <div className="stat-value">{stats.supportedBrands}</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <form className="card" onSubmit={handleSaveProfile}>
          <h2 style={{ fontSize: '1.22rem', marginBottom: '6px' }}>My Body Measurements</h2>
          <p style={{ margin: '0 0 18px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Save once and load directly inside the Size Converter.
          </p>

          <div className="form-group">
            <label>Preferred Unit</label>
            <div className="segmented-control" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`segmented-btn ${profile.unit === 'cm' ? 'active' : ''}`}
                onClick={() => setProfile({ ...profile, unit: 'cm' })}
              >
                cm
              </button>
              <button
                type="button"
                className={`segmented-btn ${profile.unit === 'in' ? 'active' : ''}`}
                onClick={() => setProfile({ ...profile, unit: 'in' })}
              >
                in
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Preferred Fit</label>
            <div className="segmented-control segmented-three" style={{ marginBottom: 0 }}>
              {['slim', 'regular', 'relaxed'].map((fit) => (
                <button
                  key={fit}
                  type="button"
                  className={`segmented-btn ${profile.fitPreference === fit ? 'active' : ''}`}
                  onClick={() => setProfile({ ...profile, fitPreference: fit })}
                  style={{ textTransform: 'capitalize' }}
                >
                  {fit}
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid" style={{ marginTop: '14px' }}>
            <div className="form-group">
              <label htmlFor="dash-chest">
                Chest <span>({profile.unit})</span>
              </label>
              <input
                id="dash-chest"
                type="number"
                step="0.1"
                className="form-control"
                value={profile.chest}
                onChange={(e) => setProfile({ ...profile, chest: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dash-waist">
                Waist <span>({profile.unit})</span>
              </label>
              <input
                id="dash-waist"
                type="number"
                step="0.1"
                className="form-control"
                value={profile.waist}
                onChange={(e) => setProfile({ ...profile, waist: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dash-shoulder">
                Shoulder <span>({profile.unit})</span>
              </label>
              <input
                id="dash-shoulder"
                type="number"
                step="0.1"
                className="form-control"
                value={profile.shoulder}
                onChange={(e) => setProfile({ ...profile, shoulder: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dash-sleeve">
                Sleeve <span>({profile.unit})</span>
              </label>
              <input
                id="dash-sleeve"
                type="number"
                step="0.1"
                className="form-control"
                value={profile.sleeve}
                onChange={(e) => setProfile({ ...profile, sleeve: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="dash-neck">
                Neck <span>({profile.unit})</span>
              </label>
              <input
                id="dash-neck"
                type="number"
                step="0.1"
                className="form-control"
                value={profile.neck}
                onChange={(e) => setProfile({ ...profile, neck: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
            {saving ? 'Saving Profile...' : 'Save Measurements'}
          </button>
        </form>

        <div className="card">
          <h2 style={{ fontSize: '1.22rem', marginBottom: '6px' }}>Saved Size Conversions</h2>
          <p style={{ margin: '0 0 18px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            History of brand comparisons you saved from the converter.
          </p>

          {history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
              <p style={{ marginBottom: '14px' }}>You haven&apos;t saved any size comparisons yet.</p>
              <Link to="/converter" className="btn btn-secondary">
                Run Your First Comparison
              </Link>
            </div>
          ) : (
            <div className="history-list">
              {history.map((entry) => (
                <div key={entry.id} className="history-item">
                  <div className="history-meta">
                    <div>
                      <strong style={{ color: 'var(--text)' }}>
                        {entry.sourceSummary
                          ? `From ${entry.sourceSummary.name} (${entry.sourceSummary.size})`
                          : `Body Measurements (${entry.unit})`}
                      </strong>{' '}
                      · <span style={{ textTransform: 'capitalize' }}>{entry.fitPreference} fit</span>
                      <div>{new Date(entry.createdAt).toLocaleString()}</div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-danger-outline"
                      style={{ padding: '6px 11px', fontSize: '0.8rem' }}
                      onClick={() => handleDeleteHistory(entry.id)}
                    >
                      Remove
                    </button>
                  </div>

                  <div className="history-chips">
                    {entry.recommendations.map((rec) => (
                      <span key={rec.brandId} className="history-chip">
                        {rec.brandName}: {rec.recommendedSize} ({rec.matchScore}%)
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
