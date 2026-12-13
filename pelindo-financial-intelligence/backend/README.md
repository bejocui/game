# TimesFM 2.5 inference service

FastAPI service intended to run separately from the Vercel static frontend.

## Run locally

Requires Python 3.11+, at least 4 GB RAM recommended, and network access to download the ~800 MB checkpoint on first run.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

Open `/docs`. Send POST `/forecast` with a JSON body:

```json
{"values":[/* at least 32 evenly spaced observations */],"horizon":12,"frequency":"monthly"}
```

## Important data limitation

The public audited statements provide annual observations for 2022–2025 (four points). This is not enough to make a defensible TimesFM forecast: the model guidance recommends at least 32 observations. Obtain consistent monthly or quarterly historical series (preferably 8+ years monthly or 8+ years quarterly) before forecasting actual company financials. Do not interpolate annual totals and present them as observed data.

## Deployment

Do not deploy this model to a 512 MB free instance: TimesFM 2.5 weights are ~800 MB and system guidance recommends at least 4 GB RAM. The Vercel Hobby frontend can call this API once a suitable Python runtime is available. Check hosting costs and terms before provisioning.
