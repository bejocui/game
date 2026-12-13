# Pelindo Financial Intelligence

Prototype dashboard for historical financial analysis and forecasting experiments.

## Current status
- Static dashboard scaffold for Vercel.
- CSV upload for user-provided historical financial data.
- Forecasting UI is marked as a prototype until a TimesFM 2.5 inference service is connected.
- TimesFM model weights are not bundled in this repository.

## Deployment
Vercel project root directory: `pelindo-financial-intelligence`.
No build step is required; this is a static HTML application.

## Data
Do not treat sample/demo values as Pelindo actuals. Upload audited financial statements and validate units, periods, and consolidation scope before analysis.

## TimesFM integration
The intended inference backend is a separate Python service using TimesFM 2.5. It must be hosted where model dependencies and weights can be loaded; Vercel serves the frontend and should not be assumed to host the full model runtime.

## License
This application scaffold is separate from Google's TimesFM package. Review the TimesFM repository and model-weight license before deployment or commercial use: https://github.com/google-research/timesfm
