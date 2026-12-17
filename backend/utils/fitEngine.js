const BRANDS = require('../data/brands');

const CM_PER_INCH = 2.54;

const DIMENSION_WEIGHTS = {
  chest: 0.4,
  shoulder: 0.25,
  waist: 0.2,
  sleeve: 0.1,
  neck: 0.05,
};

const FIT_PREFERENCE_EASE_CM = {
  slim: -1.5,
  regular: 0,
  relaxed: 2.0,
};

function toCm(value, unit) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return unit === 'in' ? Number((num * CM_PER_INCH).toFixed(2)) : Number(num.toFixed(2));
}

function fromCm(cmValue, unit) {
  if (!Number.isFinite(cmValue)) return null;
  return unit === 'in' ? Number((cmValue / CM_PER_INCH).toFixed(1)) : Number(cmValue.toFixed(1));
}

function scoreDimension(userCm, [minCm, maxCm]) {
  const midpoint = (minCm + maxCm) / 2;
  const halfSpan = Math.max((maxCm - minCm) / 2, 0.5);

  if (userCm >= minCm && userCm <= maxCm) {
    const normalizedDist = Math.abs(userCm - midpoint) / halfSpan;
    const score = Math.round(100 - normalizedDist * 14);
    return {
      score,
      status: 'Ideal Fit',
      deltaCm: Number((userCm - midpoint).toFixed(1)),
    };
  }

  if (userCm < minCm) {
    const gap = minCm - userCm;
    const score = Math.max(10, Math.round(84 - gap * 7));
    return {
      score,
      status: gap <= 2.5 ? 'Slightly Loose' : 'Too Loose',
      deltaCm: Number((userCm - minCm).toFixed(1)),
    };
  }

  const gap = userCm - maxCm;
  const score = Math.max(5, Math.round(84 - gap * 9));
  return {
    score,
    status: gap <= 2.0 ? 'Slightly Snug' : 'Too Tight',
    deltaCm: Number((userCm - maxCm).toFixed(1)),
  };
}

function buildFitAdvice(recommended, runnerUp, fitPreference, brand) {
  const notes = [];
  const statuses = Object.entries(recommended.breakdown);

  const tightAreas = statuses.filter(([, d]) => d.status === 'Too Tight' || d.status === 'Slightly Snug');
  const looseAreas = statuses.filter(([, d]) => d.status === 'Too Loose' || d.status === 'Slightly Loose');

  if (tightAreas.length === 0 && looseAreas.length === 0) {
    notes.push(`Matches your proportions cleanly in ${brand.name}'s ${brand.cutProfile} block.`);
  } else {
    if (tightAreas.length > 0) {
      notes.push(`May feel snug at the ${tightAreas.map(([k]) => k).join(' & ')}.`);
    }
    if (looseAreas.length > 0) {
      notes.push(`Extra room around the ${looseAreas.map(([k]) => k).join(' & ')}.`);
    }
  }

  if (runnerUp && recommended.score - runnerUp.score <= 6) {
    notes.push(
      `Between ${recommended.size} and ${runnerUp.size}; choose ${runnerUp.size} if you prefer a ${
        runnerUp.sizeIndex > recommended.sizeIndex ? 'roomier' : 'closer'
      } drape.`
    );
  } else if (fitPreference === 'relaxed' && brand.fitOffsetCm < 0) {
    notes.push(`${brand.name} runs slim — sizing leans toward comfort.`);
  }

  return notes.join(' ');
}

function evaluateBrand(brand, measurementsCm, fitPreference = 'regular') {
  const easeBias = FIT_PREFERENCE_EASE_CM[fitPreference] ?? 0;
  const activeDims = Object.keys(DIMENSION_WEIGHTS).filter(
    (dim) => Number.isFinite(measurementsCm[dim]) && measurementsCm[dim] > 0
  );

  if (activeDims.length === 0) {
    throw new Error('At least one valid body measurement is required.');
  }

  const totalWeight = activeDims.reduce((acc, dim) => acc + DIMENSION_WEIGHTS[dim], 0);

  const scoredSizes = brand.sizes.map((sizeRow, sizeIndex) => {
    let weightedSum = 0;
    const breakdown = {};

    for (const dim of activeDims) {
      const adjustedVal =
        dim === 'chest' || dim === 'waist' ? measurementsCm[dim] + easeBias : measurementsCm[dim];
      const result = scoreDimension(adjustedVal, sizeRow[dim]);
      const normalizedWeight = DIMENSION_WEIGHTS[dim] / totalWeight;
      weightedSum += result.score * normalizedWeight;
      breakdown[dim] = {
        ...result,
        rangeCm: sizeRow[dim],
      };
    }

    return {
      size: sizeRow.size,
      sizeIndex,
      score: Math.round(weightedSum),
      breakdown,
    };
  });

  const sorted = [...scoredSizes].sort((a, b) => b.score - a.score);
  const best = sorted[0];
  const runnerUp = sorted[1] || null;

  return {
    brandId: brand.id,
    brandName: brand.name,
    region: brand.region,
    cutProfile: brand.cutProfile,
    brandSummary: brand.summary,
    recommendedSize: best.size,
    matchScore: best.score,
    runnerUpSize: runnerUp ? runnerUp.size : null,
    runnerUpScore: runnerUp ? runnerUp.score : null,
    breakdown: best.breakdown,
    advice: buildFitAdvice(best, runnerUp, fitPreference, brand),
    allSizes: scoredSizes.map((s) => ({ size: s.size, score: s.score })),
  };
}

function inferMeasurementsFromExistingSize(sourceBrandId, sourceSize) {
  const brand = BRANDS.find((b) => b.id === sourceBrandId);
  if (!brand) {
    throw new Error('Selected source brand was not found.');
  }

  const sizeRow = brand.sizes.find(
    (s) => s.size.toUpperCase() === String(sourceSize || '').trim().toUpperCase()
  );
  if (!sizeRow) {
    throw new Error(`Size "${sourceSize}" is not available for ${brand.name}.`);
  }

  const inferredCm = {};
  for (const dim of Object.keys(DIMENSION_WEIGHTS)) {
    const [minCm, maxCm] = sizeRow[dim];
    inferredCm[dim] = Number(((minCm + maxCm) / 2).toFixed(1));
  }

  return {
    sourceBrand: { id: brand.id, name: brand.name, size: sizeRow.size },
    inferredCm,
  };
}

function convertShirtSizes({
  mode = 'measurements',
  unit = 'cm',
  fitPreference = 'regular',
  measurements = {},
  sourceBrandId,
  sourceSize,
  targetBrandIds = [],
}) {
  const normalizedUnit = unit === 'in' ? 'in' : 'cm';
  const normalizedFit = ['slim', 'regular', 'relaxed'].includes(fitPreference)
    ? fitPreference
    : 'regular';

  let measurementsCm = {};
  let sourceSummary = null;

  if (mode === 'existingSize') {
    const inferred = inferMeasurementsFromExistingSize(sourceBrandId, sourceSize);
    measurementsCm = inferred.inferredCm;
    sourceSummary = inferred.sourceBrand;
  } else {
    for (const dim of Object.keys(DIMENSION_WEIGHTS)) {
      const converted = toCm(measurements[dim], normalizedUnit);
      if (converted !== null) {
        measurementsCm[dim] = converted;
      }
    }
  }

  const targetBrands =
    Array.isArray(targetBrandIds) && targetBrandIds.length > 0
      ? BRANDS.filter((b) => targetBrandIds.includes(b.id))
      : BRANDS;

  if (targetBrands.length === 0) {
    throw new Error('Please select at least one valid target brand.');
  }

  const recommendations = targetBrands.map((brand) =>
    evaluateBrand(brand, measurementsCm, normalizedFit)
  );

  const displayMeasurements = {};
  for (const [dim, cmVal] of Object.entries(measurementsCm)) {
    displayMeasurements[dim] = fromCm(cmVal, normalizedUnit);
  }

  return {
    mode,
    unit: normalizedUnit,
    fitPreference: normalizedFit,
    sourceSummary,
    effectiveMeasurementsCm: measurementsCm,
    effectiveMeasurementsDisplay: displayMeasurements,
    recommendations,
  };
}

module.exports = {
  convertShirtSizes,
  toCm,
  fromCm,
};
