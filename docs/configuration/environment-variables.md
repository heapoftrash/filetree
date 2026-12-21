---
title: Environment variables
icon: material/variable
---

# Environment variables

Environment variables override config file values. Useful for secrets and deployment-specific settings.

## Server

| Variable | Overrides | Description |
|----------|-----------|-------------|
| `CONFIG_FILE` | — | Path to config file (YAML or JSON) |
| `ROOT_PATH` | `server.root_path` | Root directory for file operations (default: `./data`) |
| `GIN_MODE` | `server.debug` | `debug` or `release` (default: `release`) |
| `UPLOAD_SIZE_LIMIT` | `server.max_upload_bytes` | Max upload size in bytes |

## Auth

| Variable | Overrides | Description |
|----------|-----------|-------------|
| `JWT_SECRET` | `auth.jwt_secret` | Secret for signing JWTs (default: dev placeholder) |
| `LOCAL_AUTH_ENABLED` | `auth.local_auth_enabled` | `true`/`1`/`yes`/`on` to enable username/password login |
| `DEFAULT_ADMIN_USERNAME` | `users.default_admin.username` | Default admin username (used with password or auto-bootstrap) |
| `DEFAULT_ADMIN_PASSWORD` | `users.default_admin.password` | Default admin password (hashed on startup; never left plaintext in the config file) |
| `AUTO_BOOTSTRAP_ADMIN` | — | Auto-create a local admin when no login methods exist (default: on). Set `false`/`0`/`no`/`off` to disable |
| `GOOGLE_CLIENT_ID` | `auth.providers.google.client_id` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | `auth.providers.google.client_secret` | Google OAuth client secret |
| `GITHUB_CLIENT_ID` | `auth.providers.github.client_id` | GitHub OAuth client ID |
| `GITHUB_CLIENT_SECRET` | `auth.providers.github.client_secret` | GitHub OAuth client secret |
| `OAUTH_REDIRECT_URL` | `auth.oauth_redirect_url` | OAuth callback URL |

## Frontend

| Variable | Overrides | Description |
|----------|-----------|-------------|
| `FRONTEND_URL` | `frontend.url` | Frontend base URL for OAuth redirect (default: `/`) |
| `CORS_ORIGINS` | `frontend.cors_origins` | Comma-separated allowed CORS origins |

## Users

| Variable | Overrides | Description |
|----------|-----------|-------------|
| `OAUTH_ADMIN_EMAILS` | `users.oauth_admin_emails` | Comma-separated OAuth admin emails (admin + may sign in) |
| `OAUTH_ALLOWED_EMAILS` | `users.oauth_allowed_emails` | Comma-separated OAuth emails allowed to sign in without admin |
| `OAUTH_ALLOW_ALL_USERS` | `users.oauth_allow_all_users` | `true`/`1`/`yes`/`on` to allow any OAuth user to sign in (ignores email lists for sign-in) |

## First-run auto-bootstrap

When no OAuth provider is active and no usable local auth is configured, Filetree enables local auth and creates a default admin (`admin`, or `DEFAULT_ADMIN_USERNAME`) with a random password (or `DEFAULT_ADMIN_PASSWORD` if set). The plaintext password is logged once at startup — check container or process logs to sign in. Set `AUTO_BOOTSTRAP_ADMIN=false` to opt out. Without `CONFIG_FILE`, credentials are not persisted across restarts.

## Startup logging

At startup, the backend logs each config value and its source (environment, config file, or default). Secrets are masked in logs. The auto-bootstrap plaintext password is logged only in the dedicated bootstrap line.
