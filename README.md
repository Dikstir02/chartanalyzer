# Chart Analyzer

Camera-based trading chart analyzer. Capture a chart image with your webcam and get a real-time Buy / Sell / Hold signal with reasoning, powered by OpenCV computer vision.

## Features

- 📷 **Camera capture** — Snap a photo of any trading chart
- 🧠 **Computer vision analysis** — Trend lines, support/resistance zones, candlestick momentum
- 📊 **Trading signals** — BUY / SELL / HOLD with strength score and reasons
- ⚡ **FastAPI backend** + **React + Vite** frontend

## Project Structure

```
chart-analyzer/
├── backend/           # FastAPI + OpenCV analysis engine
│   ├── requirements.txt
│   └── app/
│       ├── main.py    # API server
│       └── analyzer.py # CV logic
└── frontend/          # React + Vite + Tailwind UI
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── services/api.ts
        └── components/
            ├── CameraCapture.tsx
            ├── SignalPanel.tsx
            └── ChartAnalysis.tsx
```

## Local Development

### Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend proxies `/api` to `http://localhost:8000`.

## Deployment

### Frontend — GitHub Pages (static)

```bash
cd frontend
npm install
npm run build
```

The build output goes to `frontend/dist/`. Push this to the `gh-pages` branch of your repository, or use GitHub Actions to deploy it.

> **Important:** GitHub Pages only hosts static files. The Python backend cannot run on GitHub Pages.

### Backend — Deploy Separately

Deploy the FastAPI backend to a Python-capable host (Render, Railway, Fly.io, etc.), then set the frontend's API URL:

```bash
cd frontend
echo "VITE_API_BASE=https://your-backend-url.onrender.com" > .env
npm run build
```

The deployed frontend will call your backend for image analysis.

## How It Works

1. User captures a chart image via webcam
2. Image is POSTed to `/api/analyze`
3. OpenCV detects trend lines (Hough transform), support/resistance (horizontal projection), and candlestick momentum (contours)
4. A weighted score produces a BUY / SELL / HOLD signal with reasoning

## Disclaimer

This is a rule-based computer vision prototype, not financial advice. Always verify signals with additional analysis before trading.

## License

MIT