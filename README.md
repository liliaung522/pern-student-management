# PERN Student Management System

A beginner-friendly full-stack CRUD application using PostgreSQL, Express, React, and Node.js.

## Requirements
- Node.js 20 or newer
- Git
- VS Code (recommended)
- A Neon PostgreSQL account

## Project structure
- `client/` — React + Vite frontend
- `server/` — Express REST API
- `database/schema.sql` — database table definition

## 1. Create the Neon database
1. Create a free project at https://neon.tech.
2. Open the SQL Editor and run the contents of `database/schema.sql`.
3. Copy the connection string. Keep it private.

## 2. Run the backend locally
Open a terminal in the `server` folder:

```bash
npm install
```

Copy `.env.example` to `.env` and put your Neon connection string in `DATABASE_URL`.

On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

On macOS/Linux:
```bash
cp .env.example .env
```

Then start the API:
```bash
npm run dev
```

The API runs at http://localhost:5000. Test http://localhost:5000/api/health.

## 3. Run the frontend locally
Open a second terminal in the `client` folder:

```bash
npm install
```

Copy `.env.example` to `.env` (the default URL is correct for local development), then run:
```bash
npm run dev
```

Open the URL Vite prints, usually http://localhost:5173.

## 4. Try the app
Add a student, edit the record, search, and delete it. The records are stored in Neon PostgreSQL.

## 5. Push to GitHub
From the project root:
```bash
git init
git add .
git commit -m "Build PERN student management app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/pern-student-management.git
git push -u origin main
```

Do not commit `.env` files. They are excluded by `.gitignore`.

## 6. Deploy the backend to Render
1. Create a new **Web Service** on https://render.com and connect this GitHub repository.
2. Set **Root Directory** to `server`.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Add environment variables:
   - `DATABASE_URL` = your Neon connection string
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = your Vercel website URL (you can add this after deploying the frontend)
6. Deploy and copy the Render service URL, e.g. `https://your-api.onrender.com`.
7. Test `https://your-api.onrender.com/api/health`.

## 7. Deploy the frontend to Vercel
1. Import the same GitHub repository into https://vercel.com.
2. Set **Root Directory** to `client`.
3. Vercel should detect Vite. Build command: `npm run build`; output directory: `dist`.
4. Add environment variable:
   - `VITE_API_URL` = your Render URL, e.g. `https://your-api.onrender.com`
5. Deploy.
6. Copy your Vercel URL and add it to Render's `CLIENT_URL` variable. Redeploy the backend if needed.

## Troubleshooting
- **Backend sleeps:** Render free services may sleep when idle; the first request can be slow.
- **CORS error:** Check that Render's `CLIENT_URL` exactly matches your Vercel URL, including `https://` and no trailing slash.
- **Database connection error:** Check `DATABASE_URL`, ensure the Neon project is active, and keep the full connection string intact.
- **Frontend cannot reach API:** Check `VITE_API_URL` and redeploy Vercel after changing it.
- **Missing table:** Run `database/schema.sql` in Neon SQL Editor.

## API endpoints
| Method | URL | Purpose |
|---|---|---|
| GET | `/api/health` | Check API |
| GET | `/api/students` | List/search students (`?search=...`) |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Create student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
