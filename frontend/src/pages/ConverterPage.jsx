import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const CM_PER_INCH = 2.54;

const DEFAULT_MEASUREMENTS_CM = {
  chest: '100',
  waist: '85',
  shoulder: '46',
  sleeve: '64',
  neck: '39.5',
};

function convertFieldValue(val, toUnit) {
  const num = Number(val);
  if (!val || !Number.isFinite(num) || num <= 0) return '';
  const converted = toUnit === 'in' ? num / CM_PER_INCH : num * CM_PER_INCH;
  return converted.toFixed(1);
}

function getScoreBadgeClass(score) {
  if (score >= 90) return 'score-high';
  if (score >= 78) return 'score-mid';
  return 'score-low';
}

function getStatusClass(status) {
  if (status === 'Ideal Fit') return 'status-ideal';
  if (status === 'Slightly Snug' || status === 'Slightly Loose') return 'status-warn';
  return 'status-bad';
}

export default function ConverterPage() {
  const { user } = useAuth();
  const [brands, setBrands] = useState([]);
  const [mode, setMode] = useState('measurements');
  const [unit, setUnit] = useState('cm');
  const [fitPreference, setFitPreference] = useState('regular');
  const [measurements, setMeasurements] = useState(DEFAULT_MEASUREMENTS_CM);
  const [sourceBrandId, setSourceBrandId] = useState('zara');
  const [sourceSize, setSourceSize] = useState('L');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savingHistory, setSavingHistory] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest('/brands')
      .then((data) => {
        setBrands(data.brands || []);
        setSelectedBrands((data.brands || []).map((b) => b.id));
      })
      .catch((err) => setError(err.message));
  }, []);

  function handleUnitSwitch(nextUnit) {
    if (nextUnit === unit) return;
    setMeasurements((prev) => ({
      chest: convertFieldValue(prev.chest, nextUnit),
      waist: convertFieldValue(prev.waist, nextUnit),
      shoulder: convertFieldValue(prev.shoulder, nextUnit),
      sleeve: convertFieldValue(prev.sleeve, nextUnit),
      neck: convertFieldValue(prev.neck, nextUnit),
    }));
    setUnit(nextUnit);
  }

  function handleToggleBrand(brandId) {
    setSelectedBrands((prev) =>
      prev.includes(brandId) ? prev.filter((id) => id !== brandId) : [...prev, brandId]
    );
  }

  async function handleLoadSavedProfile() {
    setError('');
    setNotice('');
    try {
      const data = await apiRequest('/dashboard');
      const p = data.profile;
      if (!p || (!p.chest && !p.waist && !p.shoulder)) {
        setNotice('No saved measurements found yet. Add them in your Dashboard.');
        return;
      }
      setMode('measurements');
      setUnit(p.unit || 'cm');
      setFitPreference(p.fitPreference || 'regular');
      setMeasurements({
        chest: p.chest ? String(p.chest) : '',
        waist: p.waist ? String(p.waist) : '',
        shoulder: p.shoulder ? String(p.shoulder) : '',
        sleeve: p.sleeve ? String(p.sleeve) : '',
        neck: p.neck ? String(p.neck) : '',
      });
      setNotice('Loaded your saved body measurement profile.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleConvert(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (selectedBrands.length === 0) {
      setError('Please select at least one target brand to compare.');
      return;
    }

    setLoading(true);
    try {
      const payload =
        mode === 'measurements'
          ? {
              mode,
              unit,
              fitPreference,
              measurements,
              targetBrandIds: selectedBrands,
            }
          : {
              mode,
              unit,
              fitPreference,
              sourceBrandId,
              sourceSize,
              targetBrandIds: selectedBrands,
            };

      const data = await apiRequest('/convert', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveToHistory() {
    if (!results || !user) return;
    setSavingHistory(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/history', {
        method: 'POST',
        body: JSON.stringify({
          mode: results.mode,
          unit: results.unit,
          fitPreference: results.fitPreference,
          sourceSummary: results.sourceSummary,
          recommendations: results.recommendations,
        }),
      });
      setNotice('Saved this comparison to your Dashboard history.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingHistory(false);
    }
  }

  const sourceBrandObj = brands.find((b) => b.id === sourceBrandId);
  const availableSourceSizes = sourceBrandObj ? sourceBrandObj.sizes.map((s) => s.size) : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  return (
    <div className="container">
      <div className="page-header">
        <h1>Cross-Brand Shirt Size Converter</h1>
        <p>
          Compare your body measurements or translate a shirt size you already wear across global
          brands.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="converter-layout">
        <form className="card" onSubmit={handleConvert}>
          <div className="segmented-control" role="tablist" aria-label="Input Mode">
            <button
              type="button"
              className={`segmented-btn ${mode === 'measurements' ? 'active' : ''}`}
              onClick={() => setMode('measurements')}
            >
              Body Measurements
            </button>
            <button
              type="button"
              className={`segmented-btn ${mode === 'existingSize' ? 'active' : ''}`}
              onClick={() => setMode('existingSize')}
            >
              Existing Shirt Size
            </button>
          </div>

          {user && mode === 'measurements' && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', marginBottom: '16px' }}
              onClick={handleLoadSavedProfile}
            >
              Load My Saved Measurements
            </button>
          )}

          <div className="form-group">
            <label>Measurement Unit</label>
            <div className="segmented-control" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`segmented-btn ${unit === 'cm' ? 'active' : ''}`}
                onClick={() => handleUnitSwitch('cm')}
              >
                Centimeters (cm)
              </button>
              <button
                type="button"
                className={`segmented-btn ${unit === 'in' ? 'active' : ''}`}
                onClick={() => handleUnitSwitch('in')}
              >
                Inches (in)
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
                  className={`segmented-btn ${fitPreference === fit ? 'active' : ''}`}
                  onClick={() => setFitPreference(fit)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {fit}
                </button>
              ))}
            </div>
          </div>

          {mode === 'measurements' ? (
            <div className="form-grid" style={{ marginTop: '14px' }}>
              <div className="form-group">
                <label htmlFor="chest">
                  Chest <span>({unit})</span>
                </label>
                <input
                  id="chest"
                  type="number"
                  step="0.1"
                  min="1"
                  className="form-control"
                  value={measurements.chest}
                  onChange={(e) => setMeasurements({ ...measurements, chest: e.target.value })}
                  placeholder={unit === 'cm' ? 'e.g. 100' : 'e.g. 39.4'}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="waist">
                  Waist <span>({unit})</span>
                </label>
                <input
                  id="waist"
                  type="number"
                  step="0.1"
                  min="1"
                  className="form-control"
                  value={measurements.waist}
                  onChange={(e) => setMeasurements({ ...measurements, waist: e.target.value })}
                  placeholder={unit === 'cm' ? 'e.g. 85' : 'e.g. 33.5'}
                />
              </div>

              <div className="form-group">
                <label htmlFor="shoulder">
                  Shoulder <span>({unit})</span>
                </label>
                <input
                  id="shoulder"
                  type="number"
                  step="0.1"
                  min="1"
                  className="form-control"
                  value={measurements.shoulder}
                  onChange={(e) => setMeasurements({ ...measurements, shoulder: e.target.value })}
                  placeholder={unit === 'cm' ? 'e.g. 46' : 'e.g. 18.1'}
                />
              </div>

              <div className="form-group">
                <label htmlFor="sleeve">
                  Sleeve <span>({unit})</span>
                </label>
                <input
                  id="sleeve"
                  type="number"
                  step="0.1"
                  min="1"
                  className="form-control"
                  value={measurements.sleeve}
                  onChange={(e) => setMeasurements({ ...measurements, sleeve: e.target.value })}
                  placeholder={unit === 'cm' ? 'e.g. 64' : 'e.g. 25.2'}
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="neck">
                  Neck / Collar <span>({unit}, optional)</span>
                </label>
                <input
                  id="neck"
                  type="number"
                  step="0.1"
                  min="1"
                  className="form-control"
                  value={measurements.neck}
                  onChange={(e) => setMeasurements({ ...measurements, neck: e.target.value })}
                  placeholder={unit === 'cm' ? 'e.g. 39.5' : 'e.g. 15.5'}
                />
              </div>
            </div>
          ) : (
            <div style={{ marginTop: '14px' }}>
              <div className="form-group">
                <label htmlFor="sourceBrand">Brand You Already Wear</label>
                <select
                  id="sourceBrand"
                  className="form-control"
                  value={sourceBrandId}
                  onChange={(e) => setSourceBrandId(e.target.value)}
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.cutProfile})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="sourceSize">Your Size in That Brand</label>
                <select
                  id="sourceSize"
                  className="form-control"
                  value={sourceSize}
                  onChange={(e) => setSourceSize(e.target.value)}
                >
                  {availableSourceSizes.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div style={{ marginTop: '8px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px',
              }}
            >
              <strong style={{ fontSize: '0.86rem' }}>Target Brands ({selectedBrands.length})</strong>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                onClick={() =>
                  setSelectedBrands(
                    selectedBrands.length === brands.length ? [] : brands.map((b) => b.id)
                  )
                }
              >
                {selectedBrands.length === brands.length ? 'Clear All' : 'Select All'}
              </button>
            </div>

            <div className="brand-select-grid">
              {brands.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  className={`brand-toggle ${selectedBrands.includes(brand.id) ? 'selected' : ''}`}
                  onClick={() => handleToggleBrand(brand.id)}
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Calculating Fit...' : 'Compare Shirt Sizes'}
          </button>
        </form>

        <div>
          {!results ? (
            <div className="card" style={{ textAlign: 'center', padding: '52px 24px' }}>
              <h3 style={{ marginBottom: '10px' }}>Your Cross-Brand Size Matrix</h3>
              <p style={{ color: 'var(--text-muted)', maxWidth: '460px', margin: '0 auto 20px' }}>
                Enter your measurements or choose a reference shirt on the left, then click{' '}
                <strong>Compare Shirt Sizes</strong> to view tailored size matches across brands.
              </p>
              <div className="brand-strip">
                {brands.slice(0, 5).map((b) => (
                  <span key={b.id} className="brand-chip">
                    {b.name}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="results-header">
                <div>
                  <h2 style={{ fontSize: '1.35rem' }}>Recommended Sizes</h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    {results.sourceSummary
                      ? `Converted from ${results.sourceSummary.name} (${results.sourceSummary.size})`
                      : `Based on your measurements in ${results.unit}`}{' '}
                    · <span style={{ textTransform: 'capitalize' }}>{results.fitPreference} fit</span>
                  </p>
                </div>

                {user ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleSaveToHistory}
                    disabled={savingHistory}
                  >
                    {savingHistory ? 'Saving...' : 'Save to Dashboard'}
                  </button>
                ) : (
                  <Link to="/auth" className="btn btn-secondary">
                    Sign In to Save Results
                  </Link>
                )}
              </div>

              {results.sourceSummary && (
                <div className="alert alert-info">
                  <strong>Inferred Baseline ({results.unit}):</strong>{' '}
                  {Object.entries(results.effectiveMeasurementsDisplay)
                    .map(([k, v]) => `${k} ${v} ${results.unit}`)
                    .join(' · ')}
                </div>
              )}

              <div className="results-grid">
                {results.recommendations.map((rec) => (
                  <div key={rec.brandId} className="result-card">
                    <div className="result-card-top">
                      <div className="result-brand">
                        <h3>{rec.brandName}</h3>
                        <span>{rec.cutProfile}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div className="size-badge" style={{ marginBottom: '6px' }}>
                          {rec.recommendedSize}
                        </div>
                        <div>
                          <span className={`score-pill ${getScoreBadgeClass(rec.matchScore)}`}>
                            {rec.matchScore}% Match
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="breakdown-list">
                      {Object.entries(rec.breakdown).map(([dim, info]) => (
                        <div key={dim} className="breakdown-item">
                          <span className="breakdown-dim">{dim}</span>
                          <span className={`breakdown-status ${getStatusClass(info.status)}`}>
                            {info.status}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="advice-box">
                      {rec.advice}
                      {rec.runnerUpSize && (
                        <div style={{ marginTop: '4px', fontWeight: 600 }}>
                          Runner-up: {rec.runnerUpSize} ({rec.runnerUpScore}%)
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
