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
