#!/usr/bin/env node
// Regenerate the dated data snapshot in ../data from the public Need More
// Tokens API (no key). Deliberately a summary, not a full price dump: the
// API has no bulk endpoint, and prices change daily. Run before a release:
//   node scripts/update-snapshot.mjs
// Respects the 60 req/min/IP limit with a 1.1s pause between calls.
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = "https://www.needmoretokens.com";
// Representative models for the cheapest-per-lane sample. Keep this list
// short and stable; resolve new slugs via GET /api/v1/models?q= first.
const SAMPLE_SLUGS = ["anthropic-claude-haiku-4-5", "openai-gpt-5-6-sol"];
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(path) {
  const res = await fetch(BASE + path, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}`);
  return res.json();
}
const csvCell = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
const toCsv = (rows) => rows.map((r) => r.map(csvCell).join(",")).join("\n") + "\n";

await mkdir(outDir, { recursive: true });

// 1) Evidence-backed free tiers (complete list, small).
const free = await getJson("/api/v1/free-tokens?limit=50");
const freeOut = {
  source: "Need More Tokens (needmoretokens.com)",
  sourceApi: `${BASE}/api/v1/free-tokens?limit=50`,
  generatedAt: free.meta?.generatedAt ?? new Date().toISOString(),
  totalMatched: free.totalMatched,
  hiddenStaleCount: free.hiddenStaleCount,
  note: "Evidence-backed API free tiers only. Quotas and conditions change; each entry carries lastVerifiedAt and a citable model page URL. A listing is a record with evidence, not an endorsement.",
  items: free.items.map((i) => ({
    provider: i.provider, providerSlug: i.providerSlug, model: i.model,
    modelSlug: i.modelSlug, title: i.title,
    quotas: (i.quotas ?? []).map((q) => ({ metricType: q.metricType, amount: q.amount, period: q.period })),
    lastVerifiedAt: i.lastVerifiedAt, url: i.url,
  })),
};
await writeFile(join(outDir, "free-tiers.json"), JSON.stringify(freeOut, null, 2) + "\n");
const freeRows = [["provider", "provider_slug", "model", "model_slug", "title", "quota_metric", "quota_amount", "quota_period", "last_verified_at", "url"]];
for (const i of freeOut.items)
  for (const q of i.quotas.length ? i.quotas : [{ metricType: "", amount: "", period: "" }])
    freeRows.push([i.provider, i.providerSlug, i.model, i.modelSlug, i.title, q.metricType, q.amount, q.period, i.lastVerifiedAt, i.url]);
await writeFile(join(outDir, "free-tiers.csv"), toCsv(freeRows));

// 2) Cheapest-per-lane sample for representative models.
const models = [];
let generatedAt = null;
for (const slug of SAMPLE_SLUGS) {
  await sleep(1100);
  const d = await getJson(`/api/v1/models/${slug}/cheapest`);
  generatedAt = d.meta?.generatedAt ?? generatedAt;
  models.push({
    slug: d.model.slug, name: d.model.name, url: d.model.url, pricingUrl: d.model.pricingUrl,
    lanes: d.lanes.map((l) => ({
      priceType: l.priceType, currency: l.currency, unit: l.unit,
      lowestAmount: l.lowest[0]?.amount ?? null,
      providersAtLowest: l.lowest.map((p) => p.provider),
    })),
  });
}
const sampleOut = {
  source: "Need More Tokens (needmoretokens.com)", generatedAt,
  scope: "Dated sample, not a full price dump. Lowest evidence-backed price per lane (price type x currency x unit x region) for representative models, from GET /api/v1/models/{slug}/cheapest. Lanes are never compared with each other. For current data use the public API or MCP server.",
  models,
};
await writeFile(join(outDir, "cheapest-sample.json"), JSON.stringify(sampleOut, null, 2) + "\n");
const sampleRows = [["model_slug", "model_name", "price_type", "currency", "unit", "lowest_amount", "providers_at_lowest", "pricing_url", "snapshot_generated_at"]];
for (const m of models)
  for (const l of m.lanes)
    sampleRows.push([m.slug, m.name, l.priceType, l.currency, l.unit, l.lowestAmount, l.providersAtLowest.join("; "), m.pricingUrl, generatedAt]);
await writeFile(join(outDir, "cheapest-sample.csv"), toCsv(sampleRows));

console.log(`Wrote free-tiers (${freeOut.items.length}) and cheapest-sample (${models.length} models) to ${outDir}`);
