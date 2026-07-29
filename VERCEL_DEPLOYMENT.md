# Vercel Production Deployment Guide

## ✅ Setup Complete

Your ThermaCity app is now configured for Vercel deployment with full live weather support.

## 📦 What Was Created

### 1. **Vercel Serverless Functions**
   - `api/health.js` - Health check endpoint
   - `api/live-data.js` - Live weather data aggregation endpoint
   - `vercel.json` - Vercel routing configuration

### 2. **Environment Setup**
   - Production and development endpoints use the same `/api/*` path
   - Automatic CORS headers for cross-origin requests
   - No external dependencies required (uses native `fetch`)

## 🚀 Deployment Steps

### Step 1: Connect GitHub to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Sign in or create an account
3. Click **"Add New..."** → **"Project"**
4. Select **"Import Git Repository"**
5. Search for and select: `thermacity_D`
6. Click **"Import"**

### Step 2: Configure Project Settings
- **Framework Preset**: Auto-detected (React)
- **Root Directory**: Leave blank
- **Build Command**: `npm run build` (auto-detected)
- **Output Directory**: `dist` (auto-detected)
- **Environment Variables**: (None required for now)

### Step 3: Deploy
1. Click **"Deploy"**
2. Wait 2-3 minutes for build to complete
3. You'll get a deployment URL: `https://your-app.vercel.app`

## ✨ How It Works

### Development (localhost)
```
Browser → /api/live-data
  ↓ (Vite proxy)
Localhost:4000 (server.js)
  ↓
Open-Meteo API → Live weather data
```

### Production (Vercel)
```
Browser → /api/live-data
  ↓
Vercel Function: /api/live-data.js
  ↓
Open-Meteo API → Live weather data
```

Both environments return identical data structures!

## 🌍 Live Weather Features

### Real-Time Data
- ✓ Country-level live weather (e.g., India, USA, Canada)
- ✓ State/Province-level live weather (20+ per country)
- ✓ District-level live weather (for drilled-down views)

### Data Sources
- **Primary**: Open-Meteo free API (300 req/hour)
- **Air Quality**: CAMS integration (included in Open-Meteo)
- **Fallback**: Modeled climate estimates if API unavailable

### Heat Risk Scoring
```
Score = (Temperature × 0.55) + (Humidity × 0.30) + (Air Quality × 0.15)
         ┌─────────────────────────────────────────────────┐
         │ Score Range:                                    │
         │ 0-2    → Low Risk (Blue)                        │
         │ 2-4    → Moderate Risk (Green)                  │
         │ 4-6    → Elevated Risk (Yellow)                 │
         │ 6-8    → High Risk (Orange)                     │
         │ 8-10   → Severe Risk (Red)                      │
         └─────────────────────────────────────────────────┘
```

## 🔧 Troubleshooting

### Live Weather Not Showing
**Issue**: Colors show modeled data instead of live weather
**Solution**:
1. Open browser DevTools (F12)
2. Go to **Network** tab
3. Filter for `live-data`
4. Check if request succeeds (200 status)
5. If 500 error: API may be rate-limited (wait 1 hour or upgrade Open-Meteo plan)

### Vercel Function Timeout
**Issue**: "Function timeout" error after 10 seconds
**Cause**: Open-Meteo API calls taking too long
**Solution**: 
- Increase timeout in `vercel.json` (change `maxDuration` to 15-30)
- Re-deploy

```json
{
  "functions": {
    "api/**/*.js": {
      "maxDuration": 30,  // Increased from 10
      "memory": 1024
    }
  }
}
```

### CORS Errors
**Issue**: "Cross-Origin Request Blocked" in browser console
**Cause**: CORS headers missing
**Solution**: Already included in `api/live-data.js` - no changes needed
- Verify `Access-Control-Allow-Origin: *` header is present
- Clear browser cache and hard refresh (Ctrl+Shift+R)

## 📊 API Response Example

### Request
```
GET /api/live-data?locationId=India&countryId=IND&state=Delhi&treeCover=15&coolRoofs=10
```

### Response
```json
{
  "id": "IND|Delhi|...",
  "name": "Delhi",
  "location": {
    "name": "Delhi",
    "latitude": 28.6139,
    "longitude": 77.2090
  },
  "weather": {
    "temperature": 41.2,
    "source": "Open-Meteo live weather + air quality",
    "observedAt": "2026-07-29T12:00Z",
    "airQuality": {
      "usAqi": 156,
      "pm25": 45.2,
      "pm10": 78.5,
      "uvIndex": 11.2
    },
    "heatRisk": {
      "score": 9.2,
      "label": "Severe",
      "apparentTemperature": 41.2,
      "source": "Open-Meteo weather + CAMS air quality"
    },
    "weather": {
      "condition": "Clear",
      "humidity": 32,
      "windSpeed": 12,
      "feelsLike": 44.6
    }
  },
  "modeledData": { ... },
  "mitigation": { "treeCover": 15, "coolRoofs": 10 },
  "status": "ready",
  "lastUpdated": "2026-07-29T12:00:00.000Z",
  "dataSources": ["Open-Meteo weather + CAMS air quality"],
  "riskScore": 92
}
```

## 🔐 Security Notes

- ✓ All API keys are public (Open-Meteo free tier)
- ✓ No sensitive data stored
- ✓ CORS enabled for public access
- ✓ Rate limiting via Open-Meteo: 300 req/hour/IP

## 📈 Monitoring & Analytics

### Vercel Dashboard
1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Select your project
3. View:
   - **Deployments**: Version history
   - **Analytics**: Performance metrics
   - **Logs**: Function execution logs
   - **Settings**: Environment variables, domains

### Check Live Weather in Production
```bash
# Test health endpoint
curl https://your-app.vercel.app/api/health

# Test live data
curl 'https://your-app.vercel.app/api/live-data?locationId=IND&countryId=IND'
```

## 🎯 Next Steps

1. **Complete the deployment** following steps above
2. **Test live weather** in production dashboard
3. **Monitor Vercel logs** for any errors
4. **Share with team** - app is now live!

## 📞 Support

For Vercel issues:
- [Vercel Documentation](https://vercel.com/docs)
- [Open-Meteo API Docs](https://open-meteo.com/en/docs)

For app-specific issues:
- Check `liveDataApi.ts` for client-side logic
- Check `api/live-data.js` for server-side logic
- Review browser DevTools Network tab for requests
