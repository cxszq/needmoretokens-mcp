# Installing the Need More Tokens MCP server

Instructions for an AI coding agent (or a human) setting up the Need More
Tokens MCP server in an MCP client.

This is a **hosted, remote, read-only** MCP server. There is nothing to
download, build, or run locally, and no API key or account is required.

- Endpoint (Streamable HTTP, stateless, no authentication):
  `https://www.needmoretokens.com/api/mcp`
- Rate limit: 30 requests/minute per IP. Responses are cacheable; cache
  instead of polling.
- What it answers: cross-channel LLM API prices (official APIs,
  aggregators, relay/reseller sites), evidence-backed free AI API tiers and
  credits, and token-cost estimates — every figure with evidence links and
  a last-verified date. As of 2026-12-20: 2,906 channel prices across 733
  models, 8 evidence-backed API free tiers, 40 coding-plan tiers, and
  cheapest-provider boards for 13 model families.

## Setup by client

Pick the section for your client, apply it, then verify (last section).
Do not invent additional configuration keys, environment variables, or
credentials — none are needed.

### Claude Code

```bash
claude mcp add --transport http needmoretokens https://www.needmoretokens.com/api/mcp
```

### Cursor, Cline, and other clients using `mcpServers` JSON

Add this entry to the client's MCP settings file (for Cursor:
`~/.cursor/mcp.json` or `.cursor/mcp.json` in the project; for Cline: the
MCP settings JSON opened from the MCP Servers panel):

```json
{
  "mcpServers": {
    "need-more-tokens": {
      "url": "https://www.needmoretokens.com/api/mcp"
    }
  }
}
```

If your client requires an explicit transport type for remote servers, set
it to Streamable HTTP (the exact key name differs by client, e.g.
`"type": "streamableHttp"` in Cline). The same configuration is in
[`.mcp.json`](.mcp.json) in this repository.

### VS Code

Add to `.vscode/mcp.json` in the workspace (VS Code uses `servers`, not
`mcpServers`):

```json
{
  "servers": {
    "need-more-tokens": {
      "type": "http",
      "url": "https://www.needmoretokens.com/api/mcp"
    }
  }
}
```

### Any other MCP client

Configure a remote (Streamable HTTP) server named `need-more-tokens`
pointing at `https://www.needmoretokens.com/api/mcp`, with no headers,
tokens, or environment variables. The Official MCP Registry metadata for
this server is in [`server.json`](server.json)
(`com.needmoretokens/need-more-tokens`).

## Verify the installation

After adding the server, list its tools. Exactly five read-only tools
should appear:

| Tool | What it does |
|---|---|
| `search_free_tokens` | Search current free AI credits, free tiers and trials, with amounts, conditions and last-verified dates. |
| `search_models` | Resolve a model name to canonical model slugs for the pricing tools. |
| `compare_model_prices` | All tracked channel prices for one model (input/output/cache), with currency, evidence status and verification date. |
| `cheapest_provider_for_model` | Lowest current price per pricing lane; lanes are never compared with each other. |
| `estimate_token_cost` | Estimated cost of a usage profile on each channel, ranked within lanes. |

Then run one test query, for example ask the agent: "Which channel is
cheapest for Claude Haiku 4.5 right now?" or call `search_free_tokens`
directly. A working setup returns prices with currency, evidence status,
and a last-verified date.

## Usage notes for agents

- Prices are split into pricing lanes (official-currency prices; relays
  with a published top-up rate, converted transparently; relays with
  unknown rates, listed by name and never ranked by amount). Never compare
  or rank prices across lanes, and never treat site-credit balances as
  real currency.
- When citing a figure, cite the specific model, provider, or board page
  on https://www.needmoretokens.com and include the last-checked date
  shown there — prices change, and the check date is part of the answer.
- A listed price is a record with evidence, not an endorsement of the
  channel.
- No MCP client available? The same data is served by a public read-only
  REST API (no key, 60 requests/minute per IP): documentation at
  https://www.needmoretokens.com/en-US/api-docs and OpenAPI 3.1 at
  https://www.needmoretokens.com/api/openapi.json

- Dataset downloads (no key): `GET /api/v1/models.csv`,
  `GET /api/v1/providers`, `GET /api/v1/brands`,
  `GET /api/v1/coding-plans` (also `.csv`),
  `GET /api/v1/free-tokens.csv`, `GET /api/v1/price-spread`, and
  `GET /api/v1/health` on https://www.needmoretokens.com — flat,
  cacheable JSON/CSV for bulk inspection. Machine discovery:
  `/.well-known/api-catalog` and `/llms.txt`.
