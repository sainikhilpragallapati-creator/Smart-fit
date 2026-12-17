const express = require('express');
const crypto = require('crypto');
const BRANDS = require('../data/brands');
const { convertShirtSizes } = require('../utils/fitEngine');
const { readDb, writeDb } = require('../utils/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/brands', (_req, res) => {
  return res.json({ brands: BRANDS });
});

router.post('/convert', (req, res) => {
  try {
    const result = convertShirtSizes(req.body || {});
    return res.json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Invalid conversion request.' });
  }
});

router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const db = await readDb();
    const profile =
      db.profiles.find((p) => p.userId === req.user.id) || {
        userId: req.user.id,
        unit: 'cm',
        fitPreference: 'regular',
        chest: null,
        waist: null,
        shoulder: null,
        sleeve: null,
        neck: null,
        updatedAt: null,
      };

    const history = db.history
      .filter((h) => h.userId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json({
      profile,
      history,
      stats: {
        savedConversions: history.length,
        supportedBrands: BRANDS.length,
        hasMeasurements: Boolean(profile.chest || profile.waist || profile.shoulder),
      },
    });
  } catch {
    return res.status(500).json({ error: 'Unable to load dashboard data.' });
  }
});

router.put('/measurements', requireAuth, async (req, res) => {
  try {
    const { unit, fitPreference, chest, waist, shoulder, sleeve, neck } = req.body || {};

    const cleanNum = (v) => {
      if (v === null || v === undefined || v === '') return null;
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? Number(n.toFixed(1)) : null;
    };

    const updatedProfile = {
      userId: req.user.id,
      unit: unit === 'in' ? 'in' : 'cm',
      fitPreference: ['slim', 'regular', 'relaxed'].includes(fitPreference)
        ? fitPreference
        : 'regular',
      chest: cleanNum(chest),
      waist: cleanNum(waist),
      shoulder: cleanNum(shoulder),
      sleeve: cleanNum(sleeve),
      neck: cleanNum(neck),
      updatedAt: new Date().toISOString(),
    };

    await writeDb((current) => {
      const exists = current.profiles.some((p) => p.userId === req.user.id);
      const profiles = exists
        ? current.profiles.map((p) => (p.userId === req.user.id ? updatedProfile : p))
        : [...current.profiles, updatedProfile];
      return { ...current, profiles };
    });

    return res.json({ profile: updatedProfile });
  } catch {
    return res.status(500).json({ error: 'Failed to save measurements.' });
  }
});

router.post('/history', requireAuth, async (req, res) => {
  try {
    const { mode, unit, fitPreference, sourceSummary, recommendations } = req.body || {};
    if (!Array.isArray(recommendations) || recommendations.length === 0) {
      return res.status(400).json({ error: 'Recommendations are required to save history.' });
    }

    const entry = {
      id: crypto.randomUUID(),
      userId: req.user.id,
      mode: mode === 'existingSize' ? 'existingSize' : 'measurements',
      unit: unit === 'in' ? 'in' : 'cm',
      fitPreference: fitPreference || 'regular',
      sourceSummary: sourceSummary || null,
      recommendations: recommendations.map((r) => ({
        brandId: r.brandId,
        brandName: r.brandName,
        recommendedSize: r.recommendedSize,
        matchScore: r.matchScore,
      })),
      createdAt: new Date().toISOString(),
    };

    await writeDb((current) => ({
      ...current,
      history: [entry, ...current.history].slice(0, 500),
    }));

    return res.status(201).json({ entry });
  } catch {
    return res.status(500).json({ error: 'Failed to save conversion history.' });
  }
});

router.delete('/history/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    let deleted = false;

    await writeDb((current) => {
      const nextHistory = current.history.filter((item) => {
        if (item.id === id && item.userId === req.user.id) {
          deleted = true;
          return false;
        }
        return true;
      });
      return { ...current, history: nextHistory };
    });

    if (!deleted) {
      return res.status(404).json({ error: 'History item not found.' });
    }
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to delete history entry.' });
  }
});

module.exports = router;
