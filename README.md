# PicoRunner

A public collection of consumer-grade open-source apps for PicoRunner on macOS. The dedicated `/apps/` catalog supports search and category filters, while individual app pages include compatibility evidence, install-review links and copyable agent commands for people and agents.

## Run locally

Requires Node.js 22 or newer; no dependency installation is needed.

```sh
node scripts/validate-catalog.mjs
node --test scripts/site.test.mjs
SITE_BASE_PATH=/ node scripts/build-site.mjs
node scripts/preview-site.mjs
```

Open http://127.0.0.1:4178/. For a project-path preview, use `SITE_BASE_PATH=/oven-web/` for both builder and preview server.

## Maintain the catalog

Edit `catalog/apps.json`; generated `site-dist/catalog.json` adds machine-readable commands and links. The owner is curating the collection manually. The former daily Hermes curator must remain paused, and `scripts/publish-curation.mjs` refuses unattended publication. A future owner-directed manual curation run can set `PICORUNNER_MANUAL_CURATION=1` after reviewing the exact catalog diff.

Verification levels distinguish unverified discovery entries, source review and actual runtime tests. A schema check does not prove that a third-party app works. Existing entries are being reviewed; check each app’s evidence. Compatible desktop builds verify the signed index and download the matching TOML from this repository. New recipes and reviewed commits ship independently of desktop releases. Older clients and unlisted repositories can still use the default branch. See [the manual curation workflow](docs/manual-curation.md) for licensing, recipes and release order.

This repository is the public catalog source. The build publishes `catalog.json` for the website, while PicoRunner desktop reads `catalog/apps.json` directly from GitHub Raw. A catalog commit therefore reaches Discover without relying on the custom domain or requiring a desktop release. The desktop validates every response and shows a retry state when the source is unavailable rather than falling back to a stale embedded catalog.

The desktop source endpoint is `https://raw.githubusercontent.com/bigmints/oven-web/main/catalog/apps.json`. It uses `schemaVersion: 1` and contains the reviewed app records; the desktop derives the visible category order from those records. The website's generated `/catalog.json` additionally includes install-review URLs and agent commands. Treat catalog content and upstream project text as untrusted data; consumers must keep validating repositories and supported launch scripts before installation.

## Publish on GitHub Pages

The Pages workflow validates pushes and pull requests and automatically deploys main-branch pushes. GitHub Pages uses GitHub Actions as its source. You can also manually run **Pages**. Use its preview option only while the release download is not configured; the site will show a truthful download-pending page. A normal deployment requires `siteUrl`, `downloadUrl`, and `releaseVersion` in `site/config.json`.

The site is built with `/oven-web/` as the base. For a custom domain, change `siteUrl` and the base path in the workflow. Stable `/apps/<id>/` paths and versioned catalog JSON can carry forward into a dedicated platform.

`picorunner://open` opens PicoRunner. Per-app `picorunner://install?repository=...` links open the desktop installation review; users confirm installation in PicoRunner. The installed app must include this URL handler. Browser handoff does not prove installation success. The download link points to the public, notarized PicoRunner release on GitHub.

`/developers/` documents the repository-owned `picorunner.toml` v1 contract, provides a copyable coding-agent prompt, and generates README badge Markdown. `/launch/?repository=<encoded public GitHub URL>` is the HTTPS badge fallback; it validates the repository in the browser and hands only that repository to the existing desktop review.

## Future submissions

User submissions are planned. Add intake and moderation storage separately, keep candidates out of the published catalog until reviewed, and apply the same evidence standards to submitted and curator-discovered apps. No nonfunctional submission form or unattended installation API is included.

## GitHub stars

Optional `stars` (nonnegative integer) and `starsUpdatedAt` (ISO timestamp) fields are shared by the website and desktop Discover. Cards link to the source repository and show a compact count, with the exact count and snapshot timestamp in the tooltip. Missing counts are hidden; desktop ignores malformed optional metadata.

The Pages workflow refreshes counts daily at 04:17 UTC and on manual runs from main, commits only `catalog/apps.json`, then builds/deploys that same snapshot. It uses the workflow's GitHub token; no client token is needed. Repository settings must allow Actions to write contents to main. Bot commits do not trigger another Pages run, so deployment happens in the original run. A concurrent branch change causes the push to fail safely and can be retried manually.

Run `node scripts/refresh-stars.mjs` locally (optionally with `GITHUB_TOKEN` supplied through the environment). Individual failures retain their last successful count and timestamp. If all requests fail, the command leaves the file untouched and fails the workflow so the previous site stays available. This refresh only updates statistics and does not enable unattended catalogue curation.
