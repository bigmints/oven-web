# Catalog contract, version 1

The maintained source is `catalog/apps.json`: `{ "schemaVersion": 1, "apps": [...] }`.
The generated `site-dist/catalog.json` adds launcher information and derived links/commands; never edit generated output. The schema and deterministic checks live in `scripts/catalog-contract.mjs`; run `node scripts/validate-catalog.mjs` after every catalog change.

Each app contains:

- `id`: stable lowercase hyphenated slug, unique across the catalog.
- `name`, `description`, `glyph`: upstream identity, plain-language purpose, and a short letter icon.
- `category`: Everyday life, Productivity, Creativity, Photos & media, Learning, Personal finance, or Wellbeing. Extend the public contract and desktop category list together when needed.
- `tags`: short relevant search terms; `accent`: six-digit hex color.
- `repository`: canonical `https://github.com/owner/repository`, no query, fragment, credentials, branch or shell syntax.
- `packageName`: actual runnable package name; `preferredScript`: `dev`, `start`, or `serve`. Do not guess through unrelated workspaces.
- `editorial`: `audience` (must be `consumer`), `reason`, `bestFor`, `requirements` (nonempty string array), `license` (SPDX when confirmed, null when unknown).
- `compatibility`: `status`, `checkedAt` (YYYY-MM-DD or null), `commit` (40-character SHA or null), `platform`, `launcherVersion`, `evidence`.

Evidence records are `{ "kind": "source", "source": "https://...", "summary": "What this source establishes" }`. Public commit permalinks support source review. Runtime evidence should link to a public, redacted test report with distinct observations for `install`, `launch`, `health`, `smoke`, `restart`, and `cleanup`. The validator checks presence; the curator must assess truth and quality. A link repeated six times without actual observations is not verification.

Source-reviewed entries also need `compatibility.launch`: `{ "packagePath": "package.json", "packageName": "actual", "script": "start", "command": "yarn start:browser", "packageManager": "yarn@4.17.1" }`. Record the exact values from the pinned upstream manifest, including null when packageManager is absent. Do not replace wrapper commands with what you assume they eventually run. The publisher fetches each pinned manifest and rejects mismatched names, scripts, commands or package-manager declarations. This network check verifies source facts, not installation or usability. Evidence summaries must agree with those facts; do not claim no native dependencies or no external services based solely on a root manifest.

`source-reviewed` and `verified` require date, commit, license and evidence. `verified` additionally requires platform, launcher version and all six runtime kinds. `blocked` needs an evidence record explaining why. Unknown values stay null. Catalog entries migrated from an existing gallery may remain `unverified`, but new entries should normally receive source review first.

For new manual listings, set `compatibility.recipe` to `catalog/recipes/<id>.toml` in oven-web and include the pinned license source and copyright. Sign the recipe index after reviewing the exact repository, revision and TOML. Desktop clients verify the signature and recipe digest at install time. The website sends only the repository URL. Older builds may use the default branch. See [manual curation](../../../docs/manual-curation.md).

Generated command: `open 'picorunner://install?repository=https%3A%2F%2Fgithub.com%2Fowner%2Frepository'`.
Launch only: `open 'picorunner://open'`.
Both require macOS with a built/installed PicoRunner app that registers the `oven` scheme. Install handoff opens review; no unattended install/status API is currently provided. A browser cannot reliably detect app installation and should offer a visible download fallback, not claim launch success.

Publishing uses `site/config.json` for public name, HTTPS site URL, real HTTPS release download URL, source URL and release version. `node scripts/build-site.mjs --release` fails without site URL, download and version. Use `SITE_BASE_PATH=/oven-web/` for GitHub project Pages or `/` for a custom-domain root. A preview build may show a truthful download-pending page.

For the later platform, retain stable IDs and versioned public JSON. Add submissions, moderation state and contributor identity in separate storage; accepted entries are exported into this contract. Avoid changing public URLs when replacing the static renderer or adding accounts.

App details can include `readme: { source, paragraphs, features }`. The source must be an actual README at the recorded repository and commit. Use short upstream excerpts with only Markdown formatting removed; check every paragraph and feature against that source. Do not label invented or promotional copy as a README excerpt. The renderer escapes all excerpt text and links to the full upstream document; it does not execute README HTML or download its media.

Optional editorial legal fields are `licenseSource` (the verified pinned license file), `copyright` (a project notice from that file), `legalNotes` (source-grounded notes), and `assetLicenses: [{ name, source, summary }]`. Asset sources require public HTTPS URLs. Distinguish code licenses from third-party media terms, and keep unconfirmed licenses explicit. The copyright notice in an AGPL license template belongs to the license text and must not be presented as the app author's copyright. GitHub star buttons open the repository; they do not assert that a star has been submitted.


Only official app logos from verified upstream sources with checked usage permissions may be displayed. Do not invent marks, redraw logos, substitute generic symbols, or create logo monograms. Until an official asset is verified, show the app name without a logo. The legacy glyph field remains for compatibility and is not rendered as app branding.
