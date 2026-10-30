# SugarSense

A web app that helps diabetic users make safer food choices. Scan a barcode (camera, photo, or manual entry), then get a traffic-light rating, nutrition details, glycemic guidance, scan history, favorites, and dashboard charts.

This is a final-year academic project. The UI is mobile-friendly, with a **left sliding navigation drawer** on phones and a persistent left sidebar on desktop.

## Tech stack

- **Frontend:** React 18 (Create React App), React Router, Chart.js, ZXing
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT + bcrypt
- **Product data:** Open Food Facts, plus local fallback barcodes
- **Hosting:** Frontend on **Vercel**, backend on **Render**

## Features

- Register / login / logout
- Camera barcode scan, image upload, and manual barcode entry
- Traffic-light classification (green / yellow / red)
- Serving guidance and glycemic analysis
- Favorites with notes
- Dashboard stats and charts
- Profile update and data export

## Project structure

```
SugarSence/
  frontend/     React app (deploy on Vercel)
  backend/      Express API (deploy on Render)
  render.yaml   Render blueprint
```

## Local setup

### Requirements

- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas URI

### 1. Backend

```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm start
```

API: `http://localhost:5000`  
Health check: `http://localhost:5000/health`

Demo login after seed:

- Email: `test@example.com`
- Password: `password123`

Sample barcodes: `8901234567890` (bread), `8901234567891` (cola), `8901234567892` (yogurt).

### 2. Frontend

```bash
cd frontend
copy .env.example .env
npm install
npm start
```

App: `http://localhost:3000`

`.env` for local frontend:

```
REACT_APP_API_URL=http://localhost:5000/api
```

## Deploy

Deploy the **backend first**, then point the frontend at that API URL.

### Backend on Render

1. Create a **Web Service** from this GitHub repo.
2. Set **Root Directory** to `backend`.
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add environment variables:

| Variable | Example |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | your Atlas connection string |
| `JWT_SECRET` | a long random string |
| `JWT_EXPIRE` | `7d` |
| `FRONTEND_URL` | `https://your-app.vercel.app` |

You can also use the included `render.yaml`. After the frontend is live, update `FRONTEND_URL` (comma-separated if you have more than one origin).

Atlas must allow Render IPs (or `0.0.0.0/0` for a student demo).

### Frontend on Vercel

1. Import the same repo in Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework: Create React App.
4. Build command: `npm run build`
5. Output directory: `build`
6. Environment variable:

| Variable | Example |
| --- | --- |
| `REACT_APP_API_URL` | `https://your-service.onrender.com/api` |

If the production build fails on ESLint warnings, add `CI=false` as an environment variable.

`frontend/vercel.json` already rewrites unknown routes to `index.html` for React Router.

After Vercel gives you a URL, set that URL as `FRONTEND_URL` on Render and redeploy the API.

## Navigation

- **Phone:** hamburger in the top bar opens a sidebar that slides in from the left.
- **Desktop (960px+):** a horizontal top navigation bar.
- Pages use fluid grids so cards, charts, forms, and tables fit small screens.

## API overview

| Area | Routes |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Food | `GET /api/food/barcode/:barcode`, `POST /api/food/scan`, `GET /api/food/history`, favorites |
| Scan | `POST /api/scan/upload`, `POST /api/scan/manual` |
| User | `GET/PUT /api/user/profile`, `GET /api/user/export` |

## Notes

- Camera scan needs HTTPS (or localhost) and camera permission.
- Image upload works best with a clear, well-lit barcode.
- Nutritional data depends on Open Food Facts coverage; unknown products can still be scanned if they exist in the local fallback set.

## Team

Annasaheb Dange College of Engineering — SugarSense final-year project.
