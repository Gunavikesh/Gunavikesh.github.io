# PrepStack deployment and security runbook

## Frontend (GitHub Pages)

The GitHub Pages workflow builds the React client from `interview-prep/client` and publishes its `dist` output at `/interview-prep/`.

Configure repository build variables/secrets:

- `PREPSTACK_API_URL`: base URL of the deployed PrepStack API. Leave unset to run fully in browser-local mode.
- `VITE_OIDC_AUTHORITY`, `VITE_OIDC_CLIENT_ID`, `VITE_OIDC_REDIRECT_URI`, `VITE_OIDC_SCOPE` and optional `VITE_OIDC_AUDIENCE`: public OIDC client settings. The client ID is not a secret; never add a client secret to Vite variables.

The browser stores learning progress and notes locally regardless of API availability. Cloud synchronization is enabled only when an access token is supplied.

## API (Render or another container host)

Set the following server-side environment variables:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | Managed PostgreSQL connection string |
| `CORS_ORIGINS` | Yes | Comma-separated exact allowed origins |
| `JWT_ISSUER` | Yes | Exact issuer claim from the identity provider |
| `JWT_AUDIENCE` | Yes | API audience configured for the access token |
| `JWT_JWKS_URL` | Yes for OIDC | Provider's trusted JSON Web Key Set URL |
| `JWT_HS256_SECRET` | Alternative | Secret for a trusted HS256 token issuer; do not use for a public browser-generated token |
| `PREPSTACK_AUTO_CREATE_SCHEMA` | No | Keep false; Alembic owns schema changes |

Do not set both `JWT_JWKS_URL` and `JWT_HS256_SECRET` unless you intentionally want the HS256 secret path to take precedence.

### Database migrations

The container starts by running `alembic upgrade head`. The migration checks for existing workspace tables so the first migration can adopt the earlier create-all schema. Back up the production database before the first migration.

Manual deployment:

```bash
cd interview-prep/backend
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Identity-provider integration

The API does not accept `X-User-Id` as identity. It derives the workspace owner from the verified JWT `sub` claim and checks signature, expiry, issuer and audience.

The React client now supports the standard OIDC Authorization Code + PKCE redirect/callback flow through `oidc-client-ts`. Configure `VITE_OIDC_AUTHORITY`, `VITE_OIDC_CLIENT_ID`, `VITE_OIDC_REDIRECT_URI`, `VITE_OIDC_SCOPE` and, when required by the provider, `VITE_OIDC_AUDIENCE` in the GitHub Pages build environment. Register the exact redirect URI with the identity provider. The access token is held in session storage for the browser tab; automatic silent renewal is intentionally disabled, so an expired session requires a new sign-in. If OIDC is not configured, a manual short-lived bearer-token connection control remains available for testing. Never put a client secret or long-lived refresh token in the frontend.

## Smoke tests

1. `GET /api/health` returns status ok without authentication.
2. `GET /api/v1/workspace` without a bearer token returns 401.
3. A valid token can read and write only the workspace whose owner matches its subject.
4. A second subject cannot read the first subject's notes or progress.
5. Expired, wrong-issuer and wrong-audience tokens are rejected.
6. GitHub Pages loads and lessons remain usable when the API is unavailable.
7. Verify the browser network panel contains no `X-User-Id` identity header.

## Rollback

- Frontend: redeploy the previous successful GitHub Pages artifact.
- API: deploy the previous image only if its schema remains compatible.
- Database: take a backup before migrations; do not run destructive downgrade migrations as an incident shortcut.
