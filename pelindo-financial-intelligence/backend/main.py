import os
from functools import lru_cache
from typing import List
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Financial Intelligence Forecast API", version="0.1.0")

class ForecastRequest(BaseModel):
    values: List[float] = Field(..., min_length=32, description="At least 32 evenly spaced observations")
    horizon: int = Field(12, ge=1, le=128)
    frequency: str = Field("monthly", pattern="^(monthly|quarterly|weekly|daily)$")

@lru_cache(maxsize=1)
def load_model():
    import torch
    import timesfm
    torch.set_float32_matmul_precision("high")
    model = timesfm.TimesFM_2p5_200M_torch.from_pretrained(
        "google/timesfm-2.5-200m-pytorch"
    )
    model.compile(timesfm.ForecastConfig(
        max_context=1024,
        max_horizon=128,
        normalize_inputs=True,
        per_core_batch_size=1,
        use_continuous_quantile_head=True,
        force_flip_invariance=True,
        infer_is_positive=False,
        fix_quantile_crossing=True,
    ))
    return model

@app.get("/health")
def health():
    return {"status": "ok", "model": "TimesFM 2.5", "loaded": load_model.cache_info().currsize > 0}

@app.post("/forecast")
def forecast(req: ForecastRequest):
    if len(req.values) < 32:
        raise HTTPException(status_code=422, detail="TimesFM 2.5 requires at least 32 historical observations. Annual data for 2022-2025 is insufficient.")
    if not all(np.isfinite(req.values)):
        raise HTTPException(status_code=422, detail="Input values must be finite numbers.")
    try:
        model = load_model()
        point, quantiles = model.forecast(horizon=req.horizon, inputs=[np.asarray(req.values, dtype=np.float32)])
        q = quantiles[0]
        return {
            "model": "TimesFM 2.5 (200M)",
            "frequency": req.frequency,
            "horizon": req.horizon,
            "forecast": [float(x) for x in point[0]],
            "lower_q10": [float(x) for x in q[:, 1]],
            "median_q50": [float(x) for x in q[:, 5]],
            "upper_q90": [float(x) for x in q[:, 9]],
            "observations": len(req.values),
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Forecast failed: {type(exc).__name__}: {exc}")

@app.get("/")
def root():
    return {"service": "Financial Intelligence Forecast API", "model": "TimesFM 2.5", "docs": "/docs"}
