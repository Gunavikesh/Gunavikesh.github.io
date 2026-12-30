# PrepStack full-stack edition

## Architecture

- `client/`: React 19 + Vite frontend.
- `backend/`: FastAPI REST API with SQLAlchemy.
- `backend/app/main.py`: health, progress and personal notes endpoints.
- `client/scripts/copy-curriculum.mjs`: copies the existing curriculum source files into the Vite public directory at development/build time.
- `client/public/curriculum/bridge.js`: exposes the original curriculum data to React. The existing course, lesson and lab source files remain the source of truth; they are not rewritten or discarded.

## Local development

### Frontend

```bash
cd interview-prep/client
npm install
npm run dev
```

### Backend

```bash
cd interview-prep/backend
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API defaults to a local SQLite database. Set `VITE_API_URL=http://localhost:8000` in `client/.env.local` to enable frontend sync during development.

## Production

Build the frontend with `npm run build`. The static React build is in `client/dist`; it can be hosted on GitHub Pages, Vercel or another static host. The FastAPI service must be deployed separately (the included Dockerfile and Render blueprint are starter deployment configuration). Configure `VITE_API_URL` at build time with the deployed API origin, and configure `CORS_ORIGINS` on the API.

GitHub Pages cannot host FastAPI or PostgreSQL. Use a separate Python-capable host and managed PostgreSQL for persistent production data.

## Data and security notes

The curriculum is loaded from the existing PrepStack JS data modules, preserving the existing topics, lessons, coding challenges and interview questions. This starter backend stores per-browser progress and notes. The browser sends an anonymous ID in `X-User-Id`; this is suitable only for a personal prototype, not secure user accounts. Add authentication, authorization, rate limiting, migrations and backups before opening it to multiple users or storing sensitive data.


## Enable deployment

1. In GitHub, open **Settings → Pages** and set the build/deployment source to **GitHub Actions**.
2. In Render, create a new Blueprint deployment from this repository. The root `render.yaml` provisions the FastAPI service and PostgreSQL database.
3. Copy the deployed API base URL from Render.
4. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret**. Create `PREPSTACK_API_URL` with the API base URL (for example, `https://your-service.onrender.com`).
5. Re-run the **Build and deploy PrepStack** workflow, or push another change under `interview-prep/`.

The workflow builds the React app and overlays the compiled files into the existing `/interview-prep/` path in the Pages artifact. The portfolio homepage and the existing standalone reference pages remain in the artifact.


## Current deployment hand-off

The React Pages workflow is committed at `.github/workflows/deploy-prepstack.yml`. It builds on pushes to `main` that touch `interview-prep/`. The initial run was cancelled while subsequent migration commits were arriving; the latest migration commit is ready for a fresh run.

The hosting accounts are not connected to this workspace, so the Render service/database and GitHub Pages repository setting cannot be provisioned from here. Complete the one-time steps in the GitHub and Render dashboards above; then the workflow can publish the site. Do not treat a successful GitHub source commit as proof of a live deployment.
