# Listing a web app

PicoRunner maintains the listing and installation recipe in oven-web. Compatible desktop versions fetch signed recipes at installation. Adding a supported web app needs no new desktop build, upstream change, README badge or outreach.

## Review and sign

1. Pick a useful consumer app with a clear first task. Prefer account-free apps with local data, a lockfile and no separate server to administer. Check the catalog for duplicates.
2. Inspect the exact GitHub revision, license text, copyright, lockfile, lifecycle scripts, build, network dependencies and storage. The manual publisher accepts MIT, ISC, BSD-2-Clause, BSD-3-Clause, Apache-2.0 and 0BSD. Retain applicable notices. Review artwork, data, trademarks and service terms separately. Omit unverified assets and endorsement claims.
3. Add `catalog/recipes/<id>.toml` here using the PicoRunner v1 manifest format. Start with an existing example. Use an included runtime, locked dependencies, argument arrays, explicit `{host}` and `{port}` arguments, a strict loopback listener and an HTTP readiness check. Exclude required interactive inputs. Avoid conflicting preferred ports. The installer refuses to overwrite an upstream manifest.
4. Add the entry to `catalog/apps.json`. Set `compatibility.recipe` to that path, record the full `compatibility.commit` and include the pinned license link and copyright. Retain the real upstream script in `compatibility.launch` for source checks. The signed TOML can select a different documented build and launch sequence.
5. Review the whole diff before signing. Run these checks with Node 22 or newer and Python 3.11 or newer from a trusted checkout.

```sh
python3 scripts/verify-source-manifests.py --changed-only
npm run recipes:sign
npm run recipes:verify
npm run check
SITE_BASE_PATH=/ node scripts/build-site.mjs --release
```

6. For a desktop compatibility check, run the following from the PicoRunner checkout using the actual oven-web path.

```sh
PICO_TEST_RECIPE_DIR=/path/to/oven-web/catalog/recipes \
  cargo test --manifest-path src-tauri/Cargo.toml signed_website_matches_desktop -- --ignored
```

7. Test an isolated installation on macOS without AI. Check loopback ownership, a browser task, restart, saved data and removal. Record evidence and exact build in a dated report. Keep local development results separate from verification of a published release.
8. Publish the catalog, changed TOMLs, `catalog/recipes/index.signed` and report in the same reviewed commit. The manual publisher accepts those files. Keep unattended publication disabled. App version changes require a fresh source review. A recipe-only fix at the same source commit also needs a new signature. Routine star and text changes need no signature.

## Signing and delivery

The desktop contains the Ed25519 public key. The matching oven-web file is `catalog/recipe-key.pub`. The signing tool reads the private key from `~/.config/picorunner/recipe-signing-key.pem` with owner-only permissions. Back it up securely outside the repositories. Keep it off CI and untrusted app hosts. Losing the key or rotating it requires a desktop trust update. The desktop updater has a separate key.

The first line of `index.signed` is a base64 Ed25519 signature over all remaining bytes. They start with the domain line `PicoRunner recipes v1` followed by JSON with issue and expiry times, app IDs, canonical GitHub URLs, full commit pins and SHA-256 hashes of exact TOML bytes. Preserve LF endings. The signature covers every recipe through its digest. Indexes expire after 180 days. Check the date with `npm run recipes:verify` and renew the index before expiry even if the catalog has not changed.

The client reads `https://raw.githubusercontent.com/bigmints/oven-web/main/catalog/recipes/index.signed` and only the matching TOML from that directory. It rejects invalid signatures, expired or older snapshots, mismatched bytes and unsafe manifests. During a CDN mismatch, retry after propagation. A valid index without the repository permits ordinary GitHub discovery. If the index is unavailable, new public GitHub installations stop. Installed apps continue to launch locally.

For the initial rollout, publish the signed files and verify the raw endpoints before shipping the desktop verifier. Then publish the listings. Older desktop versions can install the upstream default branch. Future additions within the supported runtime and manifest format require changes only in oven-web.
