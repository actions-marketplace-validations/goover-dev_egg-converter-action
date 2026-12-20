# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [v1.0.0] - 2026-12-20
### Added
- Initial release of `goover-dev/egg-converter-action` (Node.js 26 composite GitHub Action).
- Automatic conversion of Pelican YAML (`PLCN_v1`/`v2`/`v3`) eggs into Pterodactyl (`PTDL_v2`) and Calagopus JSON formats.
- Support for `alongside` and `directory` output modes, automatic `meta.update_url` generation, and GitHub Step Summary reporting.
- Unit test suite (`node --test`) and CI workflow (`ci.yml`).
