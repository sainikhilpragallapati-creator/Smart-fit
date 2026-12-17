# SmartFit API Reference

Base URL (development): `http://localhost:5000/api`

## Health
- `GET /health` — Service status check.

## Authentication
- `POST /auth/register` — `{ name, email, password }` → `{ token, user }`
- `POST /auth/login` — `{ email, password }` → `{ token, user }`
- `GET /auth/me` *(Bearer token)* → `{ user }`

## Brands & Size Conversion
- `GET /brands` — Returns all supported brand profiles and measurement charts.
- `POST /convert` — Computes cross-brand size matches:
  - Body Measurements mode: `{ mode: "measurements", unit: "cm" | "in", fitPreference: "slim" | "regular" | "relaxed", measurements: { chest, waist, shoulder, sleeve, neck }, targetBrandIds }`
  - Existing Shirt Size mode: `{ mode: "existingSize", unit, fitPreference, sourceBrandId, sourceSize, targetBrandIds }`

## User Dashboard *(Bearer token required)*
- `GET /dashboard` — Returns saved measurement `profile`, `history`, and summary `stats`.
- `PUT /measurements` — Saves/updates default measurements (`unit`, `fitPreference`, `chest`, `waist`, `shoulder`, `sleeve`, `neck`).
- `POST /history` — Saves a conversion result to history.
- `DELETE /history/:id` — Removes a saved history entry.
