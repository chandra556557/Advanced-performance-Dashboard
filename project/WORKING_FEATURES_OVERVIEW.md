# Working Features Overview

This document summarizes the features currently working in the application and how to use them.

## 1) Log Analysis (Client-side)
- Supported formats: Apache, Nginx, IIS, JSON (line-delimited), Python (uvicorn/gunicorn), Java (Tomcat/Spring Boot + key-value lines)
- Auto-detection: Yes (tries apache, nginx, iis, json, python, java)
- Processing: In-browser, no backend required
- Output: Parsed entries, statistics, AI insights
- Where: Log Analysis page (upload flow)
- Usage:
  1. Open Log Analysis
  2. Upload log file (.txt/.log)
  3. Select format or Auto-detect
  4. Click Analyze

## 2) Analytics & Visualizations
- **Statistics**: total requests, unique IPs, error rate, avg response size
- **Distributions**: status codes, HTTP methods, user agents, hourly traffic
- **Top Endpoints**: top N endpoints by volume
- **Error Details**: top statusCode:path combinations
- **AI Insights**: health score, risk level, anomalies, security threats, performance issues, recommendations, predictions
- Where: AILogAnalysisDashboard and related views

## 2a) AI Features (Working)
- **Health Score**: Composite score derived from error rate, 5xx proportion, and stability indicators.
- **Risk Level**: Classified as low/medium/high/critical based on thresholds.
- **Anomaly Detection**: Detects spikes in errors/traffic and unusual patterns by hour.
- **Security Threats**: Flags suspicious IP bursts, 401/403 spikes, possible brute-force and directory probing.
- **Performance Issues**: Highlights slow endpoints, rising 5xx, and throughput anomalies.
- **Recommendations**: Actionable guidance with priority and effort (e.g., caching, rate-limits, retries, indexing).
- **Predictions**: Short-term trends on error rate/traffic with confidence.
- **Natural Language Summary**: Concise overview of current system state and risks.
- **PDF/HTML AI Reports**: Export AI findings and charts for sharing.

## 2a) AI Features (Working)
- **Health Score**: Composite score derived from error rate, 5xx proportion, and stability indicators.
- **Risk Level**: Classified as low/medium/high/critical based on thresholds.
- **Anomaly Detection**: Detects spikes in errors/traffic and unusual patterns by hour.
- **Security Threats**: Flags suspicious IP bursts, 401/403 spikes, possible brute-force and directory probing.
- **Performance Issues**: Highlights slow endpoints, rising 5xx, and throughput anomalies.
- **Recommendations**: Actionable guidance with priority and effort (e.g., caching, rate-limits, retries, indexing).
- **Predictions**: Short-term trends on error rate/traffic with confidence.
- **Natural Language Summary**: Concise overview of current system state and risks.
- **PDF/HTML AI Reports**: Export AI findings and charts for sharing.

## 3) AI Realtime Dashboard (WebSocket Optional)
- Default: Real-time is disabled to avoid connection errors
- Feature flag: enable with env vars if needed
  - VITE_ENABLE_REALTIME=true
  - VITE_WS_URL=ws://your-server:port
- When disabled: no WebSocket connections, no periodic analytics polling; UI shows Disconnected without errors

## 4) Exporting & Reports
- **PDF Export**: Generate PDF reports from analysis (PDF export components present)
- **HTML Export**: Basic and comprehensive HTML export utilities available
- Usage: Use the export button/components within the dashboards

## 5) Sample Data & Testing
- Sample logs available:
  - sample-apache-logs.txt
  - sample-nginx-logs.txt
  - sample-json-logs.txt
  - sample-python-logs.txt
- Test helpers/scripts present under project/test-* files

## 6) UI/UX
- Tailwind-based responsive dashboards
- Tabs for overview, AI insights, security, performance, anomalies, predictions, recommendations
- Controls for auto-refresh (for real-time mode only)

## 7) Build & Run
- Install: npm install
- Dev: npm run dev
- Electron Dev: npm run electron-dev
- Build (web): npm run build
- Electron Build: npm run build-electron / dist-* scripts

## Notes
- For any log lines that fail to parse, provide a few samples and we can refine the parser quickly.
- Keep real-time disabled unless you have a WebSocket server ready.