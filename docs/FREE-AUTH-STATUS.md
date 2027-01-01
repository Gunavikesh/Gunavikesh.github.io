# Free-tier deployment status

**Architecture:** GitHub Pages + Auth0 Free + Render Free FastAPI + Supabase Free PostgreSQL.

The deployment guide is in [FREE-AUTH-DEPLOYMENT.md](./FREE-AUTH-DEPLOYMENT.md). The repository blueprint provisions only the FastAPI service; the database is external because Render Free Postgres expires after 30 days.

The application code is prepared to display the hosted OIDC sign-in/sign-out controls when the OIDC provider is configured, even if the API URL is not configured yet. Cloud sync remains unavailable until the API and database are deployed.

**Not live yet:** Auth0 tenant, Auth0 SPA/API configuration, Supabase project/database, Render service, provider secrets, GitHub Actions variables/secrets, email provider and end-to-end authentication verification. Do not claim account registration or cloud sync is live until the acceptance checklist passes.
