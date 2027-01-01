# PrepStack Architecture Audit — Phase 1

**Repository:** `Gunavikesh/Gunavikesh.github.io`  
**Audit branch:** `prepstack/phase-1-architecture-audit`  
**Audited:** 2027-01-01  
**Scope:** Read-only repository inspection followed by additive tooling/documentation changes. Existing lesson and application source files were not rewritten.

## Executive summary

PrepStack already has substantial working material and multiple implementation generations. The safest path is an incremental migration, not a rewrite.

The current repository contains:

- A published static learning workspace under `interview-prep/`.
- A large existing curriculum split across `course.js`, `lessons.js`, `labs.js`, `learn.js`, and related scripts.
- A React 19 + Vite client scaffold under `interview-prep/client/`.
- A FastAPI + SQLAlchemy API under `interview-prep/backend/`.
- A separate, small portfolio API under the repository-root `backend/`.
- Existing deployment configuration and GitHub Pages-compatible static pages.

## 1. Current architecture

### 1.1 Published learning application

The checked-in `interview-prep/index.html` is the classic application entry point and loads the following scripts in this order:

1. `course.js`
2. `labs.js`
3. `lessons.js`
4. `learn.js`
5. `project.js`
6. `app.js`

The classic user interface is rendered by the vanilla JavaScript application in `app.js`. The repository's GitHub Pages workflow, however, builds the React/Vite client and copies its `dist` output over `_site/interview-prep/` for deployment. Therefore the checked-in classic page is a legacy/fallback implementation, while the current Pages deployment is intended to serve the React build. The classic workspace includes dashboard, study plan, lesson library, question bank, code labs, notes, bookmarks/review flags, and browser persistence using `prepstack.v1`.

**Implication:** The classic application is the compatibility baseline. Existing routes, IDs, content and local progress must be preserved while new capabilities are introduced.

### 1.2 Curriculum data

The curriculum is data-driven and is currently distributed across classic JavaScript files. `learn.js` derives chapter lesson groups from `days` and `lessons`, and builds topic-specific deep dives at render time.

The lesson catalogue is already large (the `learn.js` file alone is approximately 595 KB in the audited repository listing). It includes lesson descriptions, examples, use cases, deep-dive sections and additional master-guide material.

**Implication:** Do not replace the current curriculum with a smaller hand-authored catalogue. Establish a stable schema and validation tooling around the existing content first, then enrich lessons in batches while retaining IDs and route compatibility.

### 1.3 React client

A separate React 19 + Vite application exists at `interview-prep/client/`. Its source includes:

- `src/App.jsx`
- `src/ReferencePages.jsx`
- `src/main.jsx`
- `src/styles.css`

The client copies `course.js`, `labs.js` and `lessons.js` into `public/curriculum/` during dev/build. Its Vite base path is `/interview-prep/`.

The React client is the deployment artifact selected by `.github/workflows/deploy-prepstack.yml`; the checked-in `interview-prep/index.html` remains the classic fallback page.

**Implication:** The React client is a parallel implementation, not yet the production entry point. Migration must be deliberate and tested against the deployed static route before changing the entry point.

### 1.4 FastAPI backend

The learning API is under `interview-prep/backend/` and currently provides:

- `GET /api/health`
- `GET /api/workspace`
- `GET /api/progress`
- `PUT /api/progress/{item_id}`
- `GET /api/notes`
- `PUT /api/notes/{item_id}`

It uses SQLAlchemy models for progress and notes, supports SQLite by default and PostgreSQL through `DATABASE_URL`, and configures CORS through `CORS_ORIGINS`.

**Security finding — release blocker for multi-user production:** the API currently trusts a caller-supplied `X-User-Id` header as the user identity. A client can choose another user's identifier and read or modify that user's workspace. This is an anonymous/demo identity mechanism, not authentication or authorization. Do not expose personal workspace data through this API as a production multi-user service until the identity is derived from a verified authentication credential on the server. CORS does not solve this issue.

The separate root-level `backend/main.py` is a read-only portfolio API and should not be merged into the PrepStack API without a clear product reason.

## 2. Existing capabilities to preserve

- All existing topic, day, lesson, question and lab identifiers.
- Existing classic URL hash routes and deep links.
- Current lesson text, examples, reference solutions and learning guides.
- Browser-local completion, notes, bookmarks/review flags and drafts.
- Existing code runner isolation in `runner.js` (worker-based execution); retain the isolation boundary and review its resource limits before expanding it.
- Existing roadmap, Python collections, complexity and all-in-one reference pages.
- GitHub Pages static hosting compatibility.
- Existing backend deployment configuration until a replacement is verified.

## 3. Main gaps and risks identified

| Area | Audit finding | Required action |
|---|---|---|
| Frontend ownership | Classic app is published; React app is parallel | Choose a staged migration with parity gates |
| Curriculum | Large legacy JS data and render-time deep dives | Add schema adapters and automated quality checks |
| Lesson depth | Some deep-dive content is generic by topic family | Enrich individual lessons with accurate topic-specific detail |
| Backend identity | Caller-controlled user ID header | Require verified server-side authentication before multi-user use |
| Persistence | Local browser state and API state coexist | Define conflict resolution, migration and offline behavior |
| Database | SQLAlchemy models exist; schema is created at import/startup | Introduce Alembic migrations before evolving production schema |
| Code execution | Browser worker runner exists | Preserve isolation; add limits and tests; never execute code in API process |
| Deployment | GitHub Pages and separately hosted API are viable | Add CI build/test checks and environment-specific API configuration |

## 4. Target architecture

Keep the static learning content deployable independently from the API:

- **React frontend:** curriculum navigation, continuous lesson reader, search, progress, mock interviews and visual learning.
- **Curriculum package:** versioned structured lesson data, schema validation, stable IDs and a compatibility adapter for the current data.
- **FastAPI API:** versioned REST endpoints for authenticated workspace state, content administration and interview attempts.
- **PostgreSQL:** durable user/workspace data with Alembic migrations.
- **Code runner:** isolated browser worker for the current static experience; any future server execution must use a separately sandboxed execution service, never the FastAPI process.
- **Delivery:** GitHub Pages for the static frontend; separately deployed API with explicit CORS origins and server-managed secrets.

## 5. Implementation sequence

### Phase 1 — Baseline and safeguards
- Keep this audit as the baseline.
- Record curriculum counts and IDs before transformation.
- Add automated checks for duplicate IDs, missing topic/day references, missing lesson fields and broken related-content references.
- Add frontend build and backend test commands to CI.
- Add regression checks for legacy hash routes and local progress serialization.

### Phase 2 — Curriculum schema and adapters
- Define a versioned lesson schema with stable IDs.
- Adapt existing lesson data without deleting or rewriting it.
- Add content quality reports that distinguish required, optional and not-applicable sections.
- Keep the existing renderer operational while the React renderer is brought to parity.

### Phase 3 — Lesson depth
- Enrich lessons in topic batches, starting with Python collections, functions, exceptions, iterators/generators, concurrency, FastAPI and SQL.
- Include syntax, parameters, return values, edge cases, outputs, complexity where applicable, production examples and interview follow-ups.
- Validate code examples and outputs where executable.
- Avoid generic filler and duplicated questions.

### Phase 4 — React parity and UX
- Reproduce the existing routes and core interactions in React.
- Keep the learning chapter continuous and content-first.
- Add accessible navigation, section TOC, reading progress, search, theme and responsive layouts.
- Switch the published entry point only after parity and regression tests pass.

### Phase 5 — Backend hardening
- Implement verified authentication and derive identity server-side.
- Add API versioning, Pydantic response models, centralized errors, structured logs and request IDs.
- Add Alembic migrations, database constraints and integration tests.
- Define offline/local-first synchronization and conflict rules.

### Phase 6 — Learning and interview systems
- Add structured exercises, question categories, timed mock interviews and transparent evaluation rubrics.
- Add dashboards based on persisted, well-defined activity events.
- Add interactive visualizations where they teach a concept more effectively than prose.

### Phase 7 — Release
- Run curriculum validation, frontend build, backend unit/integration tests and route smoke tests.
- Verify the GitHub Pages base path and deployed API configuration.
- Publish release notes and rollback instructions.

## 6. Acceptance gates

A phase is not complete until:

1. Existing lesson and activity IDs remain stable.
2. No existing lesson content is silently removed.
3. All changed code passes relevant automated checks.
4. The published static application still loads without the API.
5. New API functionality does not trust client-provided identity.
6. Build and deployment instructions match the actual repository.
7. Any incomplete curriculum section is reported honestly rather than marked complete.

## 7. Next implementation task

Build the curriculum inventory and validation tool first. It should read the existing curriculum sources, report counts and stable IDs, flag structural problems, and produce a machine-readable report without modifying source content. Use that baseline to guide safe schema migration and lesson enrichment.
