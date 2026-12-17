import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';

const CM_PER_INCH = 2.54;

function formatRange([minCm, maxCm], unit) {
  if (unit === 'in') {
    return `${(minCm / CM_PER_INCH).toFixed(1)} – ${(maxCm / CM_PER_INCH).toFixed(1)}`;
  }
  return `${minCm} – ${maxCm}`;
}

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [activeBrandId, setActiveBrandId] = useState('zara');
  const [unit, setUnit] = useState('cm');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/brands')
      .then((data) => {
        const list = data.brands || [];
        setBrands(list);
        if (list.length > 0) setActiveBrandId(list[0].id);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const activeBrand = brands.find((b) => b.id === activeBrandId);

  return (
    <div className="container" style={{ paddingBottom: '64px' }}>
      <div className="page-header" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px' }}>
        <div>
          <h1>Brand Size Charts</h1>
          <p>Inspect body-fit ranges and tailoring notes for every brand supported by SmartFit.</p>
        </div>

        <div className="segmented-control" style={{ width: '210px', marginBottom: 0 }}>
          <button
            type="button"
            className={`segmented-btn ${unit === 'cm' ? 'active' : ''}`}
            onClick={() => setUnit('cm')}
          >
            cm
          </button>
          <button
            type="button"
            className={`segmented-btn ${unit === 'in' ? 'active' : ''}`}
            onClick={() => setUnit('in')}
          >
            inches
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="card">Loading brand charts...</div>}

      {!loading && brands.length > 0 && (
        <>
          <div className="brand-select-grid" style={{ marginBottom: '22px' }}>
            {brands.map((b) => (
              <button
                key={b.id}
                type="button"
                className={`brand-toggle ${b.id === activeBrandId ? 'selected' : ''}`}
                onClick={() => setActiveBrandId(b.id)}
              >
                {b.name}
              </button>
            ))}
          </div>

          {activeBrand && (
            <div className="card">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '18px' }}>
                <div>
                  <h2 style={{ fontSize: '1.45rem', marginBottom: '4px' }}>{activeBrand.name}</h2>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.93rem' }}>
                    <strong>{activeBrand.cutProfile}</strong> · {activeBrand.region} — {activeBrand.summary}
                  </p>
                </div>
                <Link to="/converter" className="btn btn-primary">
                  Compare Against {activeBrand.name}
                </Link>
              </div>

              <div className="table-wrap">
                <table className="size-table">
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>Chest ({unit})</th>
                      <th>Waist ({unit})</th>
                      <th>Shoulder ({unit})</th>
                      <th>Sleeve ({unit})</th>
                      <th>Neck ({unit})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeBrand.sizes.map((row) => (
                      <tr key={row.size}>
                        <td>
                          <span className="size-badge" style={{ minWidth: '38px', padding: '4px 10px', fontSize: '0.85rem' }}>
                            {row.size}
                          </span>
                        </td>
                        <td>{formatRange(row.chest, unit)}</td>
                        <td>{formatRange(row.waist, unit)}</td>
                        <td>{formatRange(row.shoulder, unit)}</td>
                        <td>{formatRange(row.sleeve, unit)}</td>
                        <td>{formatRange(row.neck, unit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
