# PrepStack identity: self-hosted Keycloak

This directory provides a reproducible Keycloak + PostgreSQL deployment and an importable PrepStack realm. Keycloak is open-source software; the realm is configured for a public browser client using OIDC Authorization Code + PKCE (S256). The API audience is prepstack-api.

## Before deployment
1. Provision a Linux host with Docker Engine and the Docker Compose plugin.
2. Point a DNS name (for example, auth.your-domain.example) to that host.
3. Put a trusted HTTPS reverse proxy (Caddy, Nginx, or Traefik) in front of Keycloak. Do not expose Keycloak's HTTP port directly to the internet.
4. Permit inbound HTTPS only at the proxy. Keep port 8080 bound to loopback and keep PostgreSQL private.
5. Create unique, randomly generated passwords for the database and bootstrap administrator. Do not reuse application passwords.

## Start Keycloak
From the repository root:

```bash
cp keycloak/.env.keycloak.example keycloak/.env.keycloak
# Edit keycloak/.env.keycloak; set KC_HOSTNAME to the public HTTPS origin.
# Replace both password placeholders with independent random values.
docker compose --env-file keycloak/.env.keycloak -f keycloak/docker-compose.yml up -d
docker compose --env-file keycloak/.env.keycloak -f keycloak/docker-compose.yml logs -f keycloak
```

The compose stack pins Keycloak and PostgreSQL images, persists the database in a named volume, imports the prepstack realm on first start, disables public registration and direct-grant/password authentication, and enables brute-force protection. The bootstrap admin is for initial administration only.

After the first successful login:
- Create a named administrator account; require MFA for administrator accounts in the Keycloak admin console.
- Sign in with the named account and verify it has realm administration permissions.
- Remove or disable the temporary bootstrap administrator where supported by your operational process.
- Create learner accounts manually (self-registration is intentionally disabled).
- Back up the PostgreSQL volume and realm configuration securely. Never commit a live realm export containing user data or credentials.

## Reverse proxy requirements
The reverse proxy must:
- Terminate TLS with a valid certificate and redirect HTTP to HTTPS.
- Forward the original host and scheme (Host, X-Forwarded-For, X-Forwarded-Proto).
- Preserve WebSocket/HTTP upgrade headers for the admin console.
- Restrict administrative access where practical (VPN/IP allowlist).
- Never cache authentication, token, or admin-console responses.

The Keycloak container is configured with KC_PROXY_HEADERS=xforwarded, strict hostname checking, and HTTP enabled only for the private proxy-to-container hop. Do not change the loopback-only port binding unless the network boundary is equivalently protected.

## Application configuration
The imported realm creates:
- Realm: prepstack
- Public OIDC client: prepstack-web
- Exact callback: https://gunavikesh.github.io/interview-prep/
- Allowed web origin: https://gunavikesh.github.io
- Required PKCE method: S256
- Access-token lifetime: 5 minutes
- API audience mapper: prepstack-api

For a public hostname such as https://auth.your-domain.example, configure:

**GitHub Pages build variables**
- VITE_OIDC_AUTHORITY=https://auth.your-domain.example/realms/prepstack
- VITE_OIDC_CLIENT_ID=prepstack-web
- VITE_OIDC_REDIRECT_URI=https://gunavikesh.github.io/interview-prep/
- VITE_OIDC_SCOPE=openid profile email
- VITE_OIDC_AUDIENCE: leave empty; the realm's default client scope adds the API audience.

**PrepStack API environment**
- JWT_ISSUER=https://auth.your-domain.example/realms/prepstack
- JWT_AUDIENCE=prepstack-api
- JWT_JWKS_URL=https://auth.your-domain.example/realms/prepstack/protocol/openid-connect/certs
- CORS_ORIGINS=https://gunavikesh.github.io

Issuer values must match exactly, including scheme, hostname, path, and trailing-slash behavior. The API must be configured with the same public issuer Keycloak puts in tokens. Never set a browser client secret: the SPA is a public client.

## Validation
Run the static realm contract check:

```bash
python keycloak/validate_realm.py
```

Then verify in a staging environment:
1. OIDC discovery at <issuer>/.well-known/openid-configuration returns the configured issuer.
2. The browser redirects to Keycloak and completes PKCE sign-in.
3. The access token contains iss, sub, exp, and audience prepstack-api.
4. The API rejects missing, expired, wrong-issuer, and wrong-audience tokens.
5. Two different users cannot read one another's progress or notes.
6. The browser's callback URL is exactly the registered URI.
7. Sign-out and a subsequent sign-in behave as expected.

Do not enable cloud sync until these checks pass. The public learning portal remains usable with browser-local progress when the API/identity provider is not configured.

## Operations
- Keep Keycloak and PostgreSQL patched; update the pinned image versions through a reviewed change.
- Back up PostgreSQL regularly and test restore procedures.
- Monitor Keycloak authentication failures and administrative events.
- Rotate bootstrap and database credentials after suspected exposure.
- Do not enable offline access or long-lived refresh tokens for the browser client.
- Treat the Keycloak database and backups as sensitive authentication infrastructure.