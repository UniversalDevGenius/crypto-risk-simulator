# Crypto Risk Simulator (Node/TypeScript)

Backend-heavy **risk simulation API** for leveraged crypto positions.

It:
- Accepts positions (collateral, debt, liquidation thresholds)
- Computes health factors and whether a position is liquidatable
- Returns structured JSON designed to be graphed by a simple React UI

> This repo intentionally focuses on deterministic backend logic, not UI design.

## Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express

## Getting Started

```bash
npm install
npm run dev
```

Example request:

```bash
curl -X POST http://localhost:4003/api/risk \
  -H "Content-Type: application/json" \
  -d '{
    "positions": [
      { "asset": "ETH", "collateralUsd": 10000, "debtUsd": 6000, "liqThreshold": 0.8 },
      { "asset": "BTC", "collateralUsd": 5000, "debtUsd": 3000, "liqThreshold": 0.7 }
    ]
  }'
```

You will see per-position health factors, buffer percentages, and liquidation flags.

