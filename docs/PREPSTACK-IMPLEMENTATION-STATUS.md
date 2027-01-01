# PrepStack implementation status

**Working branch:** `prepstack/phase-2-to-7-engineering-academy`  
**Pull request:** [#17 — PrepStack secure API, enriched curriculum and learning studio](https://github.com/Gunavikesh/Gunavikesh.github.io/pull/17)  
**Status:** Implementation branch; changes are not merged or deployed to the public site. Keycloak deployment is now packaged and validated in CI; production hostname, secrets, and hosting still require environment-owner setup.

## Phase summary

| Phase | Status | Delivered |
|---|---|---|
| 1. Baseline and safeguards | Implemented | Architecture audit, stable-ID inventory, structural validation and CI checks |
| 2. Curriculum schema | Implemented baseline | Legacy-compatible schema contract, migration guidance and coverage report |
| 3. Lesson depth | First complete mapping pass | 255/255 lessons map to the curated topic-guide set; existing source content and IDs retained |
| 4. React learning experience | Implemented first feature set | Mock Interview Studio, algorithm visualizer, responsive learning components and progress calculation fix |
| 5. Backend hardening | Implemented | Verified JWT validation, OIDC PKCE client, API v1 routes, Alembic migration and tenant-isolation tests; Keycloak realm and audience contract added |
| 6. Interactive learning | Implemented first feature set | 100 Python/SQL coding exercises run in a Pyodide Web Worker; sorting visualizer; mock interview rubric |
| 7. Release and operations | CI verified; external deployment pending | Frontend/backend/Keycloak CI, self-hosted Keycloak + PostgreSQL Compose stack, Render blueprint, deployment/security runbook and smoke-test checklist |

## Latest verified baseline

The completed GitHub Actions run reported:

- 15 learning tracks
- 30 study days
- 255 stable-ID lessons
- 180 interview questions
- 100 coding exercises
- 255/255 lesson-to-guide mappings
- 0 duplicate IDs, broken day references, structural errors or content-field warnings
- React production build passed
- Alembic migration passed
- 8 backend API tests passed

**Important interpretation:** 255/255 means every legacy lesson resolves to a curated topic guide. It does not mean 255 completely independent chapters have been authored; related lessons share topic-level guide material. The next content-quality iteration should add lesson-specific worked outputs, method tables, edge cases and executable examples where applicable.

## Production release blockers

1. Configure the OIDC provider and register the exact GitHub Pages redirect URI.
2. Set Render values `JWT_ISSUER`, `JWT_AUDIENCE` and `JWT_JWKS_URL`.
3. Set GitHub Actions variables `PREPSTACK_OIDC_AUTHORITY`, `PREPSTACK_OIDC_CLIENT_ID`, `PREPSTACK_OIDC_REDIRECT_URI`, `PREPSTACK_OIDC_SCOPE` and optional `PREPSTACK_OIDC_AUDIENCE`.
4. Set `PREPSTACK_API_URL` as a repository secret.
5. Back up the production database and apply Alembic migrations during the API deployment.
6. Verify OIDC sign-in, cross-user isolation, local-only fallback and production smoke tests.
7. Review and merge PR #17, then verify GitHub Pages and API deployments.

Until these settings are supplied and verified, keep PR #17 as a draft. The static learning experience continues to support browser-local progress without the API.
