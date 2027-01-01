# PrepStack free-tier authentication deployment

This is the no-paid-hosting path for the existing React + FastAPI application.

## Target architecture

- **Frontend:** GitHub Pages (existing URL).
- **Identity:** Auth0 Free, using hosted Universal Login and OIDC Authorization Code + PKCE. Auth0 handles password storage, signup, verification, password reset and logout; PrepStack never stores user passwords.
- **API:** Render Free web service, using the existing FastAPI Dockerfile.
- **Database:** Supabase Free PostgreSQL. The API connects using the Supabase Postgres connection string. Do not use Render Free Postgres: it expires after 30 days.
- **Email:** Auth0 built-in email provider is for testing only (10 emails/minute, no delivery guarantee). Configure an external provider before inviting real users or relying on account recovery.

No custom domain is required for the initial setup. The Auth0 tenant hostname is the OIDC issuer.

## Free-tier caveats

- Render Free web services spin down after 15 minutes idle; the first request can take about a minute. The filesystem is ephemeral. Never store SQLite, uploads, or user data on the Render filesystem.
- Render explicitly says Free instances are for hobby/testing, not production. Free Render Postgres expires after 30 days, so this blueprint intentionally does not provision it.
- Supabase Free provides 500 MB database storage and pauses projects after about a week of low activity. It does not include automatic backups. Export data periodically.
- Auth0 Free currently includes up to 25,000 monthly active users. Limits and features can change; check the live plan before onboarding users.
- These services have no combined uptime SLA. This is a cost-free prototype/community portal setup, not a production reliability commitment.

## 1. Create Auth0 tenant and application

1. Create a free Auth0 account: https://auth0.com/signup
2. Create a tenant and note its **Domain**, for example `your-tenant.us.auth0.com`. Keep the tenant region/domain exactly as shown.
3. Create an application of type **Single Page Application** named `PrepStack Web`.
4. In its Settings, set:
   - Allowed Callback URLs: `https://gunavikesh.github.io/interview-prep/`
   - Allowed Logout URLs: `https://gunavikesh.github.io/interview-prep/`
   - Allowed Web Origins: `https://gunavikesh.github.io`
   - Save changes.
5. Open Authentication → Database and enable the Username-Password-Authentication connection for PrepStack Web. Enable sign-ups and email verification. Use Universal Login; do not build a password form that sends passwords to the PrepStack API.
6. Under Branding → Universal Login, use the hosted login experience. Users can switch to Sign up and use the password reset link.
7. Create an API named `PrepStack API` with Identifier exactly `prepstack-api` and signing algorithm RS256. Do not enable an implicit or password grant for the SPA.

The Auth0 issuer is `https://YOUR_AUTH0_DOMAIN/` (include the trailing slash).
The JWKS URL is `https://YOUR_AUTH0_DOMAIN/.well-known/jwks.json`.

## 2. Create Supabase database

1. Create a free project at https://supabase.com/dashboard.
2. Save the database password securely; do not commit it or paste it into chat.
3. In Project Settings → Database, copy the connection string for the **Session pooler** or direct connection. Prefer the Session pooler for a small external application.
4. Ensure the URI begins `postgresql://` or `postgres://`. The FastAPI app normalizes these to psycopg.
5. Keep the URI private. It is the value for Render's `DATABASE_URL`.

## 3. Deploy the FastAPI service on Render

1. Sign in at https://dashboard.render.com/ and connect the GitHub repository `Gunavikesh/Gunavikesh.github.io`.
2. Choose **New → Blueprint** and select this repository and branch `main` (or use the blueprint file in the reviewed PR branch until merged).
3. Render reads the root `render.yaml` and creates `prepstack-api`. Select the **Free** instance plan.
4. In the service Environment tab, set:
   - `DATABASE_URL` = Supabase PostgreSQL connection string
   - `JWT_ISSUER` = `https://YOUR_AUTH0_DOMAIN/` (exact Auth0 domain, trailing slash)
   - `JWT_JWKS_URL` = `https://YOUR_AUTH0_DOMAIN/.well-known/jwks.json`
   - `JWT_AUDIENCE` = `prepstack-api` (already set by blueprint)
   - `CORS_ORIGINS` = `https://gunavikesh.github.io` (already set)
5. Deploy and wait for the service to become Live. Copy its HTTPS URL, e.g. `https://prepstack-api.onrender.com`.
6. Verify `https://YOUR-RENDER-SERVICE.onrender.com/api/health` returns JSON with status `ok`.

Render runs the Dockerfile command, which applies Alembic migrations before starting Uvicorn. Keep `PREPSTACK_AUTO_CREATE_SCHEMA=false`.

## 4. Configure GitHub Pages build variables

In GitHub → repository Settings → Secrets and variables → Actions → Variables, add:

| Variable | Value |
|---|---|
| `PREPSTACK_OIDC_AUTHORITY` | `https://YOUR_AUTH0_DOMAIN/` |
| `PREPSTACK_OIDC_CLIENT_ID` | Auth0 SPA Client ID |
| `PREPSTACK_OIDC_REDIRECT_URI` | `https://gunavikesh.github.io/interview-prep/` |
| `PREPSTACK_OIDC_SCOPE` | `openid profile email` |
| `PREPSTACK_OIDC_AUDIENCE` | `prepstack-api` |

In GitHub → Settings → Secrets and variables → Actions → Secrets, add:

| Secret | Value |
|---|---|
| `PREPSTACK_API_URL` | Render service HTTPS URL, e.g. `https://prepstack-api.onrender.com` |

The existing Pages workflow already maps these repository variables/secrets into the Vite build. Re-run **Build and deploy PrepStack** after saving them. Vite values are public browser configuration; never put client secrets, database passwords, or Auth0 Management API tokens in Vite variables.

## 5. Auth0 email delivery

For initial end-to-end testing, Auth0's built-in provider can send verification and password reset emails. It is limited to testing, capped at 10 emails/minute and has no reliability guarantee. For ongoing public signups, configure a supported external provider in Auth0 → Branding → Email Provider (for example Resend or Amazon SES). The provider may have its own free-tier limits and sender-domain verification requirements. Do not assume email delivery is production-ready until a test message is received.

## 6. Acceptance tests before announcing login

- Open the portal in a private browser window. Sign in should redirect to Auth0 Universal Login.
- Register a test account with an email you control; verify the email.
- Sign out, sign in again, and test password reset.
- Complete one lesson and save a note. Confirm the UI reports cloud sync connected.
- Sign in as a second test account and confirm it cannot read the first account's progress or notes.
- Inspect API logs and verify invalid, expired, wrong-issuer and wrong-audience tokens are rejected.
- Test the API after it has idled: expect a Render cold start on the free plan.
- Export the Supabase database periodically and test restore before treating it as important data.

## Secrets checklist

Only enter secrets in the provider dashboards:
- Supabase database password / connection URI → Render `DATABASE_URL`.
- No Auth0 client secret is required for a public SPA.
- Auth0 domain, SPA client ID, issuer and API audience are identifiers/configuration, not secrets.
- Optional email-provider API key/SMTP credentials → Auth0 Email Provider settings only.
- Never commit `.env` files or place secrets in `VITE_*` variables.

## Useful dashboards

- Auth0: https://manage.auth0.com/
- Supabase: https://supabase.com/dashboard
- Render: https://dashboard.render.com/
- GitHub Actions: https://github.com/Gunavikesh/Gunavikesh.github.io/actions
