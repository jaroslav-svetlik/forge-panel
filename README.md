# ForgePanel

Ubuntu-first hosting control panel foundation built as a Go daemon with a separate Next.js admin UI.

Current version: `0.1.0`

## Stack

- Go + Fiber
- PostgreSQL + GORM
- JWT authentication
- Ubuntu system integration via a dedicated system layer
- Next.js App Router + TailwindCSS admin UI
- Live CPU, memory, and disk telemetry on the main dashboard

## Repository Layout

```text
.
├── cmd/server
├── internal
│   ├── apache
│   ├── api
│   ├── auth
│   ├── dashboard
│   ├── database
│   ├── domains
│   ├── filesystem
│   ├── middleware
│   ├── nginx
│   └── system
├── pkg
│   ├── httpx
│   └── validate
└── web
```

## Backend Notes

- The backend targets Ubuntu only.
- Domain provisioning is routed through `DomainProvisioningService`.
- Domain records store the applied panel stack so the daemon knows which web/database platform each site was provisioned against.
- Apache and nginx provisioning are modeled as separate provider implementations, while the active panel stack is selected at install or server configuration time rather than inside the add-domain form.
- Dashboard resource telemetry is collected from Ubuntu-native `/proc` data and filesystem stats.
- `SYSTEM_MOCK_MODE=true` keeps provisioning non-destructive for development while preserving the production execution flow.
- On boot, the daemon creates a default admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD` when no users exist.

## Frontend Notes

- The UI expects the API at `NEXT_PUBLIC_API_BASE_URL`, defaulting to `http://127.0.0.1:52378`.
- Authentication is JWT-based and stored client-side for this phase-one foundation.

## Local Development

1. Copy `.env.example` to `.env`.
2. Start PostgreSQL:

   ```bash
   docker compose up -d postgres
   ```

3. Install frontend dependencies:

   ```bash
   cd web && npm install
   ```

4. Run the backend with Go 1.24+ installed:

   ```bash
   go run ./cmd/server
   ```

5. Run the frontend:

   ```bash
   cd web && npm run dev
   ```

## Ubuntu Deployment Foundation

The repository now includes Ubuntu deployment artifacts for a real panel install model:

- `deploy/systemd/forgepanel-api.service`
- `deploy/systemd/forgepanel-web.service`
- `deploy/nginx/forgepanel.conf`
- `deploy/env/api.env.example`
- `deploy/env/web.env.example`
- `scripts/build-release.sh`
- `scripts/install-ubuntu.sh`

Recommended production topology:

- API daemon bound to `127.0.0.1:52378`
- Web UI bound to `127.0.0.1:52379`
- nginx reverse proxy exposed publicly on `80/443`

Operational note:

- ForgePanel stores the applied server stack on provisioned domains for audit and future migrations, but new domains inherit the panel-wide stack selected during installation or server configuration.

Typical Ubuntu deployment flow:

1. Build release artifacts:

   ```bash
   ./scripts/build-release.sh
   ```

2. Copy the repository or at least `dist/` and `deploy/` artifacts to the Ubuntu server.

3. Run the installer as root:

   ```bash
   sudo ./scripts/install-ubuntu.sh
   ```

4. Edit:

   ```text
   /etc/forgepanel/api.env
   /etc/forgepanel/web.env
   /etc/nginx/sites-available/forgepanel.conf
   ```

5. Restart services:

   ```bash
   sudo systemctl restart forgepanel-api forgepanel-web
   sudo systemctl reload nginx
   ```

Notes:

- The Ubuntu production env example is configured for live provisioning with `SYSTEM_MOCK_MODE=false`.
- Panel-wide stack selection is controlled through `DEFAULT_WEB_SERVER` and `DEFAULT_DATABASE_ENGINE`.
- Dashboard disk telemetry reads from `SYSTEM_STATS_DISK_PATH`, which defaults to `/`.
- Apache integration is scaffolded alongside nginx through Ubuntu-native paths and commands.
- For cautious rollout, you can temporarily set `SYSTEM_MOCK_MODE=true` in `/etc/forgepanel/api.env` before enabling real nginx and filesystem changes.
- The API can still be accessed directly on port `52378`, but public access should normally go through nginx on `443`.
- The frontend now supports same-origin API calls behind nginx, so you do not need a hard-coded public API base URL in production.

## Versioning

- Project releases follow Semantic Versioning.
- The current version is tracked in `VERSION`.
- Backend build metadata lives in `pkg/version/version.go`.
- Frontend package version lives in `web/package.json`.
- Use `./scripts/bump-version.sh <major.minor.patch>` to update the tracked version values together.
- Record release notes in `CHANGELOG.md`.
- Default local daemon port: `52378`

## Next Extensions

The current structure is designed to accept:

- Let's Encrypt automation
- PHP runtime management
- database provisioning for MySQL and MariaDB
- file management
- backups
- DNS management
- multi-server orchestration
