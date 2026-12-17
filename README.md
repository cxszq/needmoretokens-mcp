# Need More Tokens — MCP Server & Public API

Cross-channel LLM API prices and free AI credits, with evidence links and verification dates.

Need More Tokens tracks what official APIs, aggregators, and relay/reseller sites actually charge for the same LLM — input, output, and cache prices per 1M tokens. As of 2026-12-17 it covers 2,795 channel prices across 720 models, plus 8 evidence-backed API free tiers. (Counts change as data is re-verified; see the live site for current numbers.)

This repository contains documentation and directory metadata only. The service itself is a hosted, read-only remote MCP server and public REST API — there is nothing to install or run locally.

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

The same configuration is in [`.mcp.json`](.mcp.json) in this repository, and the Official MCP Registry metadata is in [`server.json`](server.json) (`com.needmoretokens/need-more-tokens`).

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

## How prices are compared (lanes)

Prices are split into lanes that are never mixed:

- **Official-currency prices** — what the model provider or an official channel charges, in its stated currency.
- **Relays with a published top-up rate** — reseller/relay prices converted transparently using the channel's published rate.
- **Relays with unknown rates** — listed by name, never ranked by amount, because the real cost is unknown.

Site-credit balances are never treated as real currency. "Cheapest" is only ever computed within one lane (price type × currency × unit × region), from evidence-backed current prices; standard list prices never rank. Every price links to its source and shows when it was last verified; stale data is demoted and date-stamped, not hidden. Cost estimates are platform calculations under your stated usage assumptions, not provider quotes.

When citing a figure, cite the specific model, provider, or board page and include the last-checked date shown there — prices change, and the check date is part of the answer.

## Links

- Website: https://www.needmoretokens.com
- Free AI APIs and free tiers: https://www.needmoretokens.com/en-US/free-ai-api
- Free AI credits: https://www.needmoretokens.com/en-US/free-ai-credits
- API price comparison: https://www.needmoretokens.com/en-US/api-pricing
- Coding plan comparison: https://www.needmoretokens.com/en-US/coding-plans
- LLM API price-spread report: https://www.needmoretokens.com/en-US/reports/price-spread
- Token cost calculator: https://www.needmoretokens.com/en-US/tools/token-cost-calculator
- Methodology: https://www.needmoretokens.com/en-US/methodology
- API & MCP documentation: https://www.needmoretokens.com/en-US/api-docs
- OpenAPI 3.1: https://www.needmoretokens.com/api/openapi.json
- llms.txt: https://www.needmoretokens.com/llms.txt
- Report a problem: https://www.needmoretokens.com/en-US/report

## Licence

The documentation and metadata in this repository are released under the MIT Licence (see [`LICENSE`](LICENSE)). Price and offer data served by the API/MCP endpoints remains subject to the terms on the website; a listing is a record with evidence, not an endorsement.
