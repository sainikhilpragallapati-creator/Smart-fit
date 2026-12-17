# SmartFit Architecture

```text
smartfit-project/
├── backend/       # Node.js + Express REST API, JWT auth, fit scoring engine, JSON storage
├── frontend/      # React.js + Vite SPA, routing, responsive UI & global CSS
├── docs/          # API reference and architecture documentation
├── .gitignore     # Shared Git ignore rules
└── README.md      # Setup and usage guide
```

## Fit Comparison Flow
1. Frontend collects either body measurements (`cm` or `in`) or an existing brand & shirt size.
2. Backend normalizes values to centimeters (`cm`), applies optional torso ease bias for `slim` / `regular` / `relaxed` preferences, and scores each size across weighted body dimensions (`chest`, `shoulder`, `waist`, `sleeve`, `neck`).
3. Authenticated users can persist measurement profiles and comparison history in `backend/data/db.json`.
