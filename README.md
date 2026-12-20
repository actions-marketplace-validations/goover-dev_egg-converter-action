<div align="center">
  <img src="https://raw.githubusercontent.com/goover-dev/.github/main/assets/social-banner.png" alt="egg-converter-action Banner" width="100%" />

  # Pelican Egg Converter Action

  **GitHub Action to convert Pelican YAML eggs into Pterodactyl (`PTDL_v2`) and Calagopus JSON formats.**

  [![CI](https://github.com/goover-dev/egg-converter-action/actions/workflows/ci.yml/badge.svg)](https://github.com/goover-dev/egg-converter-action/actions/workflows/ci.yml)
  [![GitHub Release](https://img.shields.io/github/v/release/goover-dev/egg-converter-action?include_prereleases&label=Version&color=brightgreen&logo=github)](https://github.com/goover-dev/egg-converter-action/releases/latest)
  [![Discord](https://img.shields.io/discord/1158000498952126464?label=Discord&logo=discord&logoColor=white)](https://dsc.gg/goover)
  [![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
  [![Support](https://img.shields.io/badge/Support-donate.goover.dev-ff69b4?logo=ko-fi&logoColor=white)](https://donate.goover.dev)
</div>

---

## Features
- Scans a repository for Pelican eggs (`PLCN_v1` / `PLCN_v2` / `PLCN_v3` in `.yaml` / `.yml`).
- Generates **Pterodactyl (`PTDL_v2`)** JSON (`pterodactyl-egg-*.json`) with stringified config blocks, pipe-joined rules, and `startup` string.
- Generates **Calagopus** JSON (`calagopus-egg-*.json`) with native JSON config objects, `startup_commands` map, array `rules`, and preserved UUID.
- Populates `meta.update_url` automatically when `raw-base-url` is provided.
- Writes a Markdown conversion summary table to `$GITHUB_STEP_SUMMARY`.

## Usage

```yaml
name: Convert Pelican Eggs

on:
  push:
    branches: [main]
    paths:
      - '**/*.yaml'
      - '**/*.yml'
  workflow_dispatch:

permissions:
  contents: write

jobs:
  convert:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v7

      - name: Convert Pelican YAML eggs to Pterodactyl & Calagopus
        uses: goover-dev/egg-converter-action@v1
        with:
          source-dir: .
          targets: pterodactyl,calagopus
          output-mode: alongside
          raw-base-url: https://raw.githubusercontent.com/${{ github.repository }}/main

      - name: Commit converted eggs
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add '**/*-egg-*.json'
          git diff --cached --quiet || (git commit -m "chore(eggs): auto-convert Pelican eggs to Pterodactyl & Calagopus" && git push)
```

## Inputs

| Input | Default | Description |
| :--- | :--- | :--- |
| `source-dir` | `.` | Root directory to scan for Pelican `.yaml` / `.yml` eggs. |
| `targets` | `pterodactyl,calagopus` | Comma-separated target formats (`pterodactyl`, `calagopus`). |
| `output-mode` | `alongside` | `alongside` (next to each YAML egg) or `directory` (under `output-dir/<target>/`). |
| `output-dir` | `converted-eggs` | Destination folder when `output-mode: directory`. |
| `raw-base-url` | `""` | Base raw URL used to populate `meta.update_url` in generated JSON files. |

## Outputs

| Output | Description |
| :--- | :--- |
| `source-count` | Number of Pelican source eggs processed. |
| `converted-count` | Total number of converted JSON files written. |

## Support & Contribute
- **Discord:** [dsc.gg/goover](https://dsc.gg/goover)
- **Contributors:** See [CONTRIBUTORS.md](CONTRIBUTORS.md)
- **Donate:** [donate.goover.dev](https://donate.goover.dev)
