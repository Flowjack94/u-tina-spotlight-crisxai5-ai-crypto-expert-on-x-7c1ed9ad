import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Spotlight @crisxai5 entry: copies POST.json (which names the published X
// post) into the grader's output directory, after validating the URL.
// Stdlib only; no network, no dependencies.

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, "POST.json");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message) {
  console.error(`[spotlight] ${message}`);
  process.exit(1);
}

function main() {
  if (!existsSync(SOURCE)) {
    fail(`POST.json not found at ${SOURCE}; the entry has no post URL yet.`);
  }
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(SOURCE, "utf-8"));
  } catch (err) {
    fail(`POST.json is not valid JSON: ${err.message}`);
  }
  const raw = typeof parsed?.url === "string" ? parsed.url.trim() : "";
  // Canonicalize a pasted post URL: drop tracking query/fragment (?s=..,
  // ?t=..) and any trailing slash, so the stored URL is the plain form
  // the house expects.
  const url = raw.replace(/[?#].*$/, "").replace(/\/+$/, "");
  if (!POST_URL.test(url)) {
    fail(
      "POST.json does not name a real published X post URL " +
        "(expected https://x.com/<handle>/status/<id>); " +
        `got ${JSON.stringify(parsed?.url ?? null)}.`,
    );
  }
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "POST.json"), JSON.stringify({ url }, null, 2) + "\n", "utf-8");
  console.log(`[spotlight] wrote POST.json for ${url}`);
}

main();
