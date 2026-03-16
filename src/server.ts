import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

interface Position {
  asset: string;
  collateralUsd: number;
  debtUsd: number;
  liqThreshold: number; // e.g. 0.8 = liquidate when debt/collateral > 80%
}

interface RiskResult extends Position {
  healthFactor: number;
  liquidatable: boolean;
  bufferPercent: number;
}

function simulateRisk(positions: Position[]): RiskResult[] {
  return positions.map((p) => {
    const ratio = p.debtUsd === 0 ? 0 : p.debtUsd / p.collateralUsd;
    const healthFactor = p.liqThreshold === 0 ? Infinity : p.liqThreshold / (ratio || 0.000001);
    const liquidatable = ratio > p.liqThreshold;
    const bufferPercent = Math.max(0, (p.liqThreshold - ratio) * 100);
    return { ...p, healthFactor, liquidatable, bufferPercent };
  });
}

app.get("/", (_req, res) => {
  res.json({
    name: "Crypto Risk Simulator",
    status: "ok",
    message: "POST /api/risk with positions to simulate liquidation risk.",
  });
});

app.post("/api/risk", (req, res) => {
  const { positions } = req.body ?? {};
  if (!Array.isArray(positions)) {
    return res.status(400).json({ error: "positions must be an array" });
  }

  const normalized: Position[] = [];
  for (const raw of positions) {
    if (!raw) continue;
    const { asset, collateralUsd, debtUsd, liqThreshold } = raw;
    if (
      !asset ||
      typeof collateralUsd !== "number" ||
      typeof debtUsd !== "number" ||
      typeof liqThreshold !== "number"
    ) {
      return res
        .status(400)
        .json({ error: "each position must have asset, collateralUsd, debtUsd, liqThreshold (numbers)" });
    }
    normalized.push({ asset, collateralUsd, debtUsd, liqThreshold });
  }

  const results = simulateRisk(normalized);

  res.json({
    positions: normalized,
    results,
    notes: [
      "In a real system, prices, haircuts, and thresholds would come from risk engines.",
      "This API is intended to be consumed by a very simple React UI or dashboards.",
      "Focus is on deterministic backend logic; UI is intentionally minimal."
    ],
  });
});

const port = process.env.PORT || 4003;
app.listen(port, () => {
  console.log(`Crypto Risk Simulator listening on http://localhost:${port}`);
});

