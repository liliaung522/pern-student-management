# Deployment: Vercel + Render + Neon

This repository deploys the React/Vite frontend to Vercel, the Express API to Render, and uses Neon PostgreSQL.

## 1. Prepare GitHub

1. Rotate the Neon database password if the original `server/.env` from the supplied archive contained a real credential.
2. Confirm that `.env` files are not tracked: `git status --ignored`. The repository `.gitignore` excludes `.env` and `.env.*` while retaining `.env.example`.
3. Push this project to a GitHub repository. Do not commit real environment files, connection strings, or passwords.

## 2. Set up Neon

1. Create a Neon project and database.
2. In the Neon SQL Editor, run `database/schema.sql` to create the `students` table.
3. Copy the PostgreSQL connection string from Neon. Prefer the pooled connection string for this hosted application and keep `sslmode=require` in the connection string. Treat it as a secret.

## 3. Deploy the API on Render

1. In Render, create a Web Service from the GitHub repository.
2. Set **Root Directory** to `server`.
3. Set **Build Command** to `npm ci`.
4. Set **Start Command** to `npm start`.
5. Add environment variables:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = the Neon connection string
   - `CLIENT_URL` = the exact Vercel frontend origin, e.g. `https://your-app.vercel.app` (add after deploying Vercel; no trailing slash)
6. Deploy. Test `https://YOUR-RENDER-SERVICE.onrender.com/api/health`. A successful response should report `status: ok` and `database: connected`.

A `render.yaml` Blueprint manifest is included at the repository root. You can also configure the service manually using the settings above.

## 4. Deploy the frontend on Vercel

1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `client`.
3. Framework preset: **Vite**. Install command: `npm ci` (if the dashboard exposes this setting), build command: `npm run build`, and output directory: `dist`.
4. Add the environment variable `VITE_API_URL` = `https://YOUR-RENDER-SERVICE.onrender.com` (no trailing slash).
5. Deploy and copy the resulting Vercel origin.

## 5. Finish CORS configuration

Return to Render and set `CLIENT_URL` to the exact Vercel origin, including `https://` and excluding a trailing slash. If you use more than one frontend origin, separate the origins with commas. Redeploy/restart the Render service after changing the variable.

## 6. Verify the deployed application

- Open the Vercel site.
- Confirm the student list loads.
- Create a test student, edit it, search for it, and delete it.
- Confirm `/api/health` reports a connected database.
- Check Render logs and browser developer tools if requests fail.

## Environment variable reference

### Render (backend)

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `CLIENT_URL` | Vercel frontend origin |

### Vercel (frontend)

| Variable | Value |
|---|---|
| `VITE_API_URL` | Render API base URL |

Only put `VITE_API_URL` in Vercel. Never put `DATABASE_URL` in frontend environment variables: Vite-exposed variables are included in browser assets.

## Notes

- The SQL schema must be applied to Neon before the API can pass its database health check.
- The API listens on `process.env.PORT`, as required by Render.
- Render free instances may spin down when idle, so the first request after inactivity can be slow.
- Changing Vercel environment variables requires a new deployment to take effect.
- Changing Render environment variables requires the service to restart/redeploy.
