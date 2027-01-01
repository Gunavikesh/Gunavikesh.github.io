# PrepStack deployment and security runbook

## Frontend (GitHub Pages)

The GitHub Pages workflow builds the React client from `interview-prep/client` and publishes its `dist` output at `/interview-prep/`.

Configure GitHub repository settings (Settings → Secrets and variables → Actions):

- Secret `PREPSTACK_API_URL`: base URL of the deployed PrepStack API. Leave unset to run fully in browser-local mode.
- Variables `PREPSTACK_OIDC_AUTHORITY`, `PREPSTACK_OIDC_CLIENT_ID`, `PREPSTACK_OIDC_REDIRECT_URI`, `PREPSTACK_OIDC_SCOPE` and optional `PREPSTACK_OIDC_AUDIENCE`: public OIDC client settings. The deployment workflow maps these to the Vite variables. The client ID is not a secret; never add a client secret to Vite variables.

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

## Identity-provider integration: self-hosted Keycloak

A production-ready Keycloak + PostgreSQL Compose stack and importable realm are provided in [keycloak/](../keycloak/README.md). The realm configures a public OIDC client using Authorization Code + PKCE S256, exact GitHub Pages redirect/origin allowlists, a five-minute access token, brute-force protection, disabled public registration, disabled implicit/direct-grant flows, and the prepstack-api audience mapper.

Deploy Keycloak on a host with a stable DNS name and HTTPS reverse proxy. Keep the Keycloak HTTP port private and PostgreSQL inaccessible from the public internet. Copy keycloak/.env.keycloak.example to keycloak/.env.keycloak, replace both passwords with independent random secrets, set KC_HOSTNAME to the public HTTPS origin, then run:

```bash
docker compose --env-file keycloak/.env.keycloak -f keycloak/docker-compose.yml up -d
```

For an identity hostname of https://auth.your-domain.example, set the following values.

GitHub repository Actions variables (mapped by the deployment workflow to the Vite build variables):
- PREPSTACK_OIDC_AUTHORITY=https://auth.your-domain.example/realms/prepstack
- PREPSTACK_OIDC_CLIENT_ID=prepstack-web
- PREPSTACK_OIDC_REDIRECT_URI=https://gunavikesh.github.io/interview-prep/
- PREPSTACK_OIDC_SCOPE=openid profile email
- Leave PREPSTACK_OIDC_AUDIENCE empty; the Keycloak realm adds the API audience through its default client scope.

API environment:
- JWT_ISSUER=https://auth.your-domain.example/realms/prepstack
- JWT_AUDIENCE=prepstack-api
- JWT_JWKS_URL=https://auth.your-domain.example/realms/prepstack/protocol/openid-connect/certs
- CORS_ORIGINS=https://gunavikesh.github.io

Register the exact callback and web origin in Keycloak. Never create a browser client secret or place server secrets in Vite variables. The API validates the token signature, expiry, issuer, audience and subject from Keycloak's JWKS. It does not trust X-User-Id. Do not enable cloud sync until the sign-in and two-user isolation smoke tests pass. The static learning portal continues to support browser-local progress without an identity provider or API.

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
