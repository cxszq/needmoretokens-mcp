# Need More Tokens — MCP Server & Public API

<p align="center"><img src="https://www.needmoretokens.com/logo-400.png" alt="Need More Tokens logo" width="120" height="120"></p>

Cross-channel LLM API prices and free AI credits, with evidence links and verification dates.

Need More Tokens tracks what official APIs, aggregators, and relay/reseller sites actually charge for the same LLM — input, output, and cache prices per 1M tokens. As of 2026-12-20 it covers 2,906 channel prices across 733 models, plus 8 evidence-backed API free tiers, 40 coding-plan tiers from 13 providers, and cheapest-provider boards for 13 model families (each ranked within pricing lanes against the official price where one exists). (Counts change as data is re-verified; see the live site for current numbers.)

This repository contains documentation, directory metadata and a dated data snapshot (see below). The service itself is a hosted, read-only remote MCP server and public REST API — there is nothing to install or run locally.

A listed price is a record with evidence, not an endorsement of the channel.

## Remote MCP server

- Endpoint (Streamable HTTP, stateless, no authentication): `https://www.needmoretokens.com/api/mcp`
- Rate limit: 30 requests/minute per IP. Responses are cacheable; please cache instead of polling.

Add it to any MCP client that supports remote HTTP servers:

```json
{
  "mcpServers": {
    "need-more-tokens": {
      "url": "https://www.needmoretokens.com/api/mcp"
    }
  }
}
```

Claude Code:

```bash
claude mcp add --transport http needmoretokens https://www.needmoretokens.com/api/mcp
```

Step-by-step setup instructions for AI coding agents are in [`llms-install.md`](llms-install.md). The same configuration is in [`.mcp.json`](.mcp.json) in this repository, and the Official MCP Registry metadata is in [`server.json`](server.json) (`com.needmoretokens/need-more-tokens`).

### Tools

All five tools are read-only.

| Tool | What it does |
|---|---|
| `search_free_tokens` | Search current free AI credits, free tiers and trials, with amounts, conditions and last-verified dates. |
| `search_models` | Resolve a model name to canonical model slugs for the pricing tools. |
| `compare_model_prices` | All tracked channel prices for one model (input/output/cache), with currency, evidence status and verification date. |
| `cheapest_provider_for_model` | Lowest current price per pricing lane; lanes are never compared with each other. |
| `estimate_token_cost` | Estimated cost of a usage profile on each channel, ranked within lanes. |

Example questions:

- "Which channel is cheapest for Claude Haiku 4.5 right now?"
- "Are there any free API tiers for Gemini or Groq?"
- "What would 1M input + 200K output tokens cost per channel?"

## Public REST API

No API key required; everything is read-only. Rate limit: 60 requests/minute per IP.

- Documentation: https://www.needmoretokens.com/en-US/api-docs
- OpenAPI 3.1 description: https://www.needmoretokens.com/api/openapi.json

```bash
# Search free credits
curl "https://www.needmoretokens.com/api/v1/free-tokens?q=claude&limit=5"

# Channel prices for one model
curl "https://www.needmoretokens.com/api/v1/models/anthropic-claude-haiku-4-5/prices"

# Lane-wise cheapest + usage total
curl "https://www.needmoretokens.com/api/v1/models/anthropic-claude-haiku-4-5/cheapest?inputTokens=100000&outputTokens=20000&cacheHitRate=0.5"
```

### Dataset endpoints

Flat, cacheable dataset downloads (JSON, with CSV twins where shown):

| Endpoint | Contents |
|---|---|
| `GET /api/v1/models.csv` | Model catalogue: coverage, evidence and freshness counts per model |
| `GET /api/v1/providers` | Provider index |
| `GET /api/v1/brands` | Brand index |
| `GET /api/v1/coding-plans` / `.csv` | Coding-plan tiers with currency lanes and verification dates |
| `GET /api/v1/free-tokens.csv` | Evidence-backed free tiers and credits |
| `GET /api/v1/price-spread` | Price-spread report statistics by pricing lane |
| `GET /api/v1/health` | Service health |

Machine discovery: `/.well-known/api-catalog`, `/llms.txt`, and the
OpenAPI 3.1 description above.

## How prices are compared (lanes)

Prices are split into lanes that are never mixed:

- **Official-currency prices** — what the model provider or an official channel charges, in its stated currency.
- **Relays with a published top-up rate** — reseller/relay prices converted transparently using the channel's published rate.
- **Relays with unknown rates** — listed by name, never ranked by amount, because the real cost is unknown.

Site-credit balances are never treated as real currency. "Cheapest" is only ever computed within one lane (price type × currency × unit × region), from evidence-backed current prices; standard list prices never rank. Every price links to its source and shows when it was last verified; stale data is demoted and date-stamped, not hidden. Cost estimates are platform calculations under your stated usage assumptions, not provider quotes.

When citing a figure, cite the specific model, provider, or board page and include the last-checked date shown there — prices change, and the check date is part of the answer.

## Data snapshot

This repository also carries a small, dated snapshot of the public data, so
the numbers behind the site can be inspected and cited without calling the
API:

- [`data/free-tiers.json`](data/free-tiers.json) /
  [`data/free-tiers.csv`](data/free-tiers.csv) — every evidence-backed API
  free tier currently tracked (8 as of the snapshot date), with quotas,
  last-verified dates and links to the model pages.
- [`data/cheapest-sample.json`](data/cheapest-sample.json) /
  [`data/cheapest-sample.csv`](data/cheapest-sample.csv) — the lowest
  evidence-backed price per pricing lane for a few representative models
  (for example Claude Haiku 4.5: $1 input / $5 output per 1M tokens in the
  USD lane; GPT-5.6 Sol: $5 / $30).

The snapshot is a sample with a generation date, not a full price dump, and
it goes stale: prices change, and each price on the site carries its own
last-verified date. For current data use the public API or the MCP server
above. Regenerate the snapshot with `node scripts/update-snapshot.mjs`
(it reads only the public, no-key API and stays within its rate limit).

The snapshot files in `data/` are licensed under CC BY 4.0 (see [`data/LICENSE`](data/LICENSE)); attribution is a link back to needmoretokens.com.

When citing a figure from the snapshot, cite the snapshot date and link the
model or board page on [needmoretokens.com](https://www.needmoretokens.com)
— for example the [free AI APIs board](https://www.needmoretokens.com/en-US/free-ai-api),
the [API price comparison](https://www.needmoretokens.com/en-US/api-pricing),
the [coding plan comparison](https://www.needmoretokens.com/en-US/coding-plans)
or the [price-spread report](https://www.needmoretokens.com/en-US/reports/price-spread).

## Links

- Website: https://www.needmoretokens.com
- Free AI APIs and free tiers: https://www.needmoretokens.com/en-US/free-ai-api
- Free AI credits: https://www.needmoretokens.com/en-US/free-ai-credits
- API price comparison: https://www.needmoretokens.com/en-US/api-pricing
- Coding plan comparison: https://www.needmoretokens.com/en-US/coding-plans
- LLM API price-spread report: https://www.needmoretokens.com/en-US/reports/price-spread
- Cheapest API by model family: [Claude](https://www.needmoretokens.com/en-US/cheapest-claude-api) · [GPT](https://www.needmoretokens.com/en-US/cheapest-gpt-api) · [Gemini](https://www.needmoretokens.com/en-US/cheapest-gemini-api) · [DeepSeek](https://www.needmoretokens.com/en-US/cheapest-deepseek-api) · [Qwen](https://www.needmoretokens.com/en-US/cheapest-qwen-api) · [GLM](https://www.needmoretokens.com/en-US/cheapest-glm-api) · [Grok](https://www.needmoretokens.com/en-US/cheapest-grok-api) · [Kimi](https://www.needmoretokens.com/en-US/cheapest-kimi-api) · [MiniMax](https://www.needmoretokens.com/en-US/cheapest-minimax-api) · [MiMo](https://www.needmoretokens.com/en-US/cheapest-mimo-api) · [Tencent Hy](https://www.needmoretokens.com/en-US/cheapest-tencent-hy-api) · [Mistral](https://www.needmoretokens.com/en-US/cheapest-mistral-api) · [Gemma](https://www.needmoretokens.com/en-US/cheapest-gemma-api)
- Token cost calculator: https://www.needmoretokens.com/en-US/tools/token-cost-calculator
- Methodology: https://www.needmoretokens.com/en-US/methodology
- API & MCP documentation: https://www.needmoretokens.com/en-US/api-docs
- OpenAPI 3.1: https://www.needmoretokens.com/api/openapi.json
- llms.txt: https://www.needmoretokens.com/llms.txt
- Report a problem: https://www.needmoretokens.com/en-US/report

## Licence

The documentation and metadata in this repository are released under the MIT Licence (see [`LICENSE`](LICENSE)). The dated snapshot files in `data/` are released under CC BY 4.0 (see [`data/LICENSE`](data/LICENSE)). Price and offer data served live by the API/MCP endpoints remains subject to the terms on the website; a listing is a record with evidence, not an endorsement.
