# Curated recipes tested on 27 December 2026

A local development build based on PicoRunner 0.3.15 with the new recipes ran on macOS 27.2.1, Apple Silicon. The published 0.3.15 build does not include these recipes. The listings use the source-reviewed label because the installation tests used the development client. The three upstream projects required no changes.

Each project had a matching MIT license and package manifest at the recorded revision. The native installer downloaded the pinned archive into a separate test library. The test compared the recorded source revision to the inspected commit, used locked dependencies and completed with zero repair attempts. Each app passed repeated native readiness checks and HTTP 200 at the root. The test confirmed loopback-only listeners with lsof and exercised the UI in an isolated Chromium profile with external browser requests blocked. The same checks ran after Stop and Start. PicoRunner then stopped and uninstalled each test app, and confirmed removal of its files and library entry.

| Project and source | Setup | Browser task | After restart |
| --- | --- | --- | --- |
| [Kanban Board](https://github.com/NemesLaszlo/Kanban-Board/tree/4207602d03d35bb9988391ee0aa11b5015267a75) | Node 26, npm ci, build, preview on 127.0.0.1 port 43124 | Created Garden and added Plant tomatoes to To do. Reload confirmed the saved task. | Reopened Garden and found the task. |
| [Pixel Refiner](https://github.com/HappyOnigiri/PixelRefiner/tree/347c671ba3bc3b62df31bbf52620cc4d4759738d) | Node 24, frozen pnpm install, build, preview on port 43126 | Processed a synthetic 64 × 64 two-color image and downloaded a 133-byte PNG with a valid PNG signature. | Repeated the export successfully. |
| [Recipe Jar](https://github.com/sbmagar13/recipe-jar/tree/20090062f7ab7c9b05f23193906c66bb56cc754b) | Node 24, npm ci, Vite development server on port 43125 | Created and saved a four-serving dal recipe. | Found the saved card in My Jar. |

An initial development run exited before producing results. The bundled frontend build completed the tests. A simultaneous install exposed a conflicting browser address, fixed by claiming each port before setup. The final run shared a reservation ledger across all three test libraries. A Kanban test that navigated away immediately after entry retained the board but lost the last task. The repeat waited for the save and verified the task after reload and restart. Immediate close remains a risk. Recipe Jar uses its development server because the standalone server binds all interfaces. Online search, external imports, telemetry, written notices for redistributed assets and live upgrades between revisions were outside these tests.

## Selection

Scores use 0–2 each for usefulness, local value, setup fit, first use and maintenance confidence.

- Kanban Board scored 2, 2, 2, 2, 1. Shared boards and file merges work without an account. The example is easy to explore. Save timing warrants another check on updates.
- Pixel Refiner scored 2, 2, 2, 2, 1. Image cleanup works in the browser, a file drop starts processing, and locked setup passed. The pinned pnpm and Vite versions need rechecking on updates.
- Recipe Jar scored 2, 2, 2, 2, 1. Personal recipes and shopping lists work without an account. Manual entry is clear. Recheck the import proxy as external sites change.

Pantry relies on an external meal service for search. Kami includes a native Git dependency. Neither was selected for this account-free starter set. Vaulted Money was set aside before a full source review because of the large multi-platform download.

## Signed recipe delivery

The follow-up build loaded the website build’s signed index and TOMLs through the native debug test directory. The same public key, signature, digest, source pin and manifest checks apply to HTTPS downloads. All three installs recorded the expected commit and a recipe digest with zero repair attempts. The Garden task and dal recipe survived restart on loopback ports 43127 and 43128. Pixel Refiner exported a PNG before and after restart on 43129. All three library entries and test workspaces were removed.

Separate native runs changed one TOML and one index. Both stopped before registering an app or trying AI repair. A prepublication check of the real GitHub Raw endpoint returned HTTP 404 and also stopped cleanly. The first successful runs used locally built signed artifacts. The update tests cover detecting a changed recipe at the same commit and retaining the chosen port.

## Live installation checks

After [publication of the signed files](https://github.com/bigmints/oven-web/commit/0590961), downloads from the default GitHub Raw URLs matched the signed bytes. The native client fetched the index and TOMLs over HTTPS without a fixture override. All three installs recorded the expected source pins and recipe digests. No AI or repair attempts were needed.

Kanban Board kept its Garden task on port 43130. Recipe Jar kept the saved dal recipe on 43131. Pixel Refiner exported a PNG on 43132 before and after restart. All three listened on loopback and passed readiness, restart and uninstall checks. The upstream package and license checks also passed at each pinned commit.
