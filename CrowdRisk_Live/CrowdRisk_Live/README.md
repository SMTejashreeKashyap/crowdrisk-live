# CrowdRisk Live

Demo dashboard: 9 zones, live person detection for zone 5, replay data for the rest.

## Files
- index.html: page layout
- style.css: light and dark themes, backgrounds
- app.js: camera, detection, routing, alerts
- data.js: replay values, predictions and results

## Run
1. Unzip the folder.
2. In the folder run: python -m http.server 8000
3. Open http://localhost:8000 in Chrome.

Internet is needed for TensorFlow.js, the COCO-SSD model and the font.
