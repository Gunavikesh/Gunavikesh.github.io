#!/usr/bin/env python3
"""Fail CI if the checked-in Keycloak realm weakens PrepStack's OIDC contract."""
import json
from pathlib import Path

realm_path = Path(__file__).parent / "realm" / "prepstack-realm.json"
realm = json.loads(realm_path.read_text(encoding="utf-8"))

assert realm["realm"] == "prepstack"
assert realm["enabled"] is True
assert realm["registrationAllowed"] is False
assert realm["bruteForceProtected"] is True
assert 60 <= realm["accessTokenLifespan"] <= 600
assert realm["revokeRefreshToken"] is True
assert realm["refreshTokenMaxReuse"] == 0

client = next(item for item in realm["clients"] if item["clientId"] == "prepstack-web")
assert client["enabled"] is True
assert client["publicClient"] is True
assert client["standardFlowEnabled"] is True
assert client["implicitFlowEnabled"] is False
assert client["directAccessGrantsEnabled"] is False
assert client["serviceAccountsEnabled"] is False
assert client["attributes"]["pkce.code.challenge.method"] == "S256"
assert client["redirectUris"] == ["https://gunavikesh.github.io/interview-prep/"]
assert client["webOrigins"] == ["https://gunavikesh.github.io"]
assert "prepstack-api" in client["defaultClientScopes"]
assert "offline_access" not in client.get("optionalClientScopes", [])

scope = next(item for item in realm["clientScopes"] if item["name"] == "prepstack-api")
mapper = next(item for item in scope["protocolMappers"] if item["name"] == "prepstack-api-audience")
assert mapper["config"]["included.client.audience"] == "prepstack-api"
assert mapper["config"]["access.token.claim"] == "true"
assert mapper["config"]["id.token.claim"] == "false"

print("Keycloak realm contract passed: PKCE S256, exact callback/origin, API audience, no public registration.")
