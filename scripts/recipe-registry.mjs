import { createHash, createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { existsSync, lstatSync, readFileSync, readdirSync, writeFileSync, renameSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateCatalog } from "./catalog-contract.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const domain = "PicoRunner recipes v1\n";
const lifetime = 180 * 86400;
const clock = () => Math.floor(Date.now() / 1000);
const indexPath = join(root, "catalog/recipes/index.signed");
const keyPath = join(homedir(), ".config/picorunner/recipe-signing-key.pem");
const publicKey = createPublicKey({
  key: { kty: "OKP", crv: "Ed25519", x: Buffer.from(
    readFileSync(join(root, "catalog/recipe-key.pub"), "utf8").trim(), "base64"
  ).toString("base64url") },
  format: "jwk",
});

// The signed bytes cover only execution metadata. Daily star refreshes and
// changes to editorial text never need access to the signing key.
export function entriesFor(catalog, directory = join(root, "catalog/recipes")) {
  const errors = validateCatalog(catalog);
  if (errors.length) throw new Error(errors.join("\n"));
  const files = new Set(readdirSync(directory).filter(f => f !== "index.signed"));
  const entries = [];
  for (const app of catalog.apps) {
    if (!app.compatibility.recipe) continue;
    const file = app.id + ".toml";
    const path = join(directory, file);
    if (app.id.length > 100 || app.repository.endsWith(".git") || !files.delete(file) || !lstatSync(path).isFile())
      throw new Error("Missing or unsafe recipe for " + app.id);
    const body = readFileSync(path);
    if (!body.length || body.length > 65536) throw new Error("Invalid recipe size for " + app.id);
    entries.push({
      id: app.id,
      repository: app.repository,
      revision: app.compatibility.commit,
      sha256: createHash("sha256").update(body).digest("hex"),
    });
  }
  if (files.size) throw new Error("Unlisted recipe files: " + [...files].join(", "));
  return entries.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

function payload(entries, issuedAt) {
  return domain + JSON.stringify({ issuedAt, expiresAt: issuedAt + lifetime, recipes: entries }, null, 2) + "\n";
}

export function signIndex(entries, key, issuedAt = clock()) {
  const message = payload(entries, issuedAt);
  return sign(null, Buffer.from(message), key).toString("base64") + "\n" + message;
}

export function verifyIndex(bytes, entries, key = publicKey, now = clock()) {
  if (bytes.length > 1048576 || bytes.indexOf(10) !== 88)
    throw new Error("Invalid recipe index framing");
  const signature = Buffer.from(bytes.subarray(0, 88).toString(), "base64");
  const message = bytes.subarray(89);
  if (!verify(null, message, key, signature)) throw new Error("Invalid recipe index signature");
  const { issuedAt } = JSON.parse(message.toString().slice(domain.length));
  if (!Number.isSafeInteger(issuedAt) || issuedAt > now + 300 || issuedAt + lifetime <= now)
    throw new Error("Recipe index expired or dated in the future. Review and sign again.");
  if (!message.equals(Buffer.from(payload(entries, issuedAt))))
    throw new Error("Signed recipes differ from the catalog or TOML. Review changes and sign again.");
  return issuedAt;
}

export function verifyRegistry(catalog) {
  const issuedAt = verifyIndex(readFileSync(indexPath), entriesFor(catalog));
  const remaining = issuedAt + lifetime - clock();
  if (remaining < 30 * 86400) {
    console.warn("::warning::PicoRunner signed recipes expire in " + Math.ceil(remaining / 86400) +
      " days. Review and renew with npm run recipes:sign.");
  }
  return issuedAt;
}

function signReviewed(catalog) {
  const entries = entriesFor(catalog);
  // Parse TOML as data, without starting any app or running setup commands.
  execFileSync("python3", ["-I", "-c", `
import json, sys, tomllib, pathlib
for app in json.load(sys.stdin)["apps"]:
    path = app["compatibility"].get("recipe")
    if not path: continue
    recipe = tomllib.loads(pathlib.Path(path).read_text(encoding="utf-8"))
    launch = recipe["launch"]
    steps = recipe["setup"]["steps"]
    if (recipe["schema"] != 1 or recipe["name"] != app["name"] or
        launch.get("host", "127.0.0.1") != "127.0.0.1" or not 1 <= launch["port"] <= 65535 or
        "{port}" not in launch["command"] or "{host}" not in launch["command"] or
        not any(step.get("kind") == "dependencies" and step.get("locked") is True for step in steps) or
        recipe["health"]["type"] != "http" or any(i.get("required") for i in recipe.get("inputs", []))):
        sys.exit("Review the unattended setup for " + path)
`], { cwd: root, input: JSON.stringify(catalog), stdio: ["pipe", "inherit", "inherit"] });
  const file = lstatSync(keyPath);
  if (!file.isFile() || (file.mode & 0o077)) throw new Error("Use an owner-only signing key file.");
  const key = createPrivateKey(readFileSync(keyPath));
  const issuedAt = clock();
  if (existsSync(indexPath)) {
    const old = readFileSync(indexPath);
    const previous = JSON.parse(old.subarray(89 + domain.length).toString());
    if (issuedAt <= previous.issuedAt) throw new Error("Sign a newer snapshot. Check the system clock and retry.");
  }
  const bytes = Buffer.from(signIndex(entries, key, issuedAt));
  verifyIndex(bytes, entries);
  const temp = indexPath + ".tmp-" + process.pid;
  writeFileSync(temp, bytes, { flag: "wx" });
  renameSync(temp, indexPath);
  console.log("Signed", entries.length, "reviewed recipes. No files were published.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const catalog = JSON.parse(readFileSync(join(root, "catalog/apps.json"), "utf8"));
  if (process.argv[2] === "sign") signReviewed(catalog);
  else {
    const issued = verifyRegistry(catalog);
    console.log("Recipe index verified. Renew before", new Date((issued + lifetime) * 1000).toISOString());
  }
}
