# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog and this project follows Semantic Versioning.

## [Unreleased]

### Added
- Selectable per-domain stack preferences for `nginx` or `apache`, plus `mysql` or `mariadb`.
- Apache provisioning service scaffold for Ubuntu with config generation, enable, test, and reload hooks.
- Live dashboard telemetry for CPU, memory, and disk usage sourced from the daemon.

### Changed
- Default daemon port changed to `52378` for local and production-oriented configuration defaults.
- Frontend API client now supports same-origin operation for nginx reverse proxy deployments.
- Domain provisioning now resolves the target web server provider dynamically instead of hardwiring nginx.
- Database engine choice is now persisted on domains as provisioning intent for the upcoming database module.
- New domains now inherit the panel-wide stack automatically instead of choosing Apache/Nginx or MySQL/MariaDB inside the add-domain flow.

### Added
- Ubuntu deployment foundation with systemd service units, nginx reverse proxy template, production env examples, Linux release build script, and Ubuntu installer script.
- Live provisioning foundation for Ubuntu with non-root API service execution, sudoers policy, real nginx config installation, web root ownership handling, and default site scaffold creation.

## [0.1.0] - 2026-03-20

### Added
- Initial Go daemon foundation with Fiber, PostgreSQL, JWT authentication, and modular internal architecture.
- Domain management module with create and list endpoints plus mock-ready provisioning flow.
- Ubuntu-oriented system layer abstractions for filesystem, nginx, and shell command execution.
- Next.js admin UI with authentication, domains page, and cPanel-inspired grouped tools homepage.
- Local project versioning foundation via `VERSION`, backend build metadata, and a version bump script.
