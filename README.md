# assistant-kit

A reusable AI assistant backend that any website can add as an "Ask" chat. It runs on a Cloudflare Worker, uses Claude through the official Anthropic SDK, and answers from each site's own published content.

First site: [grdev-us.com](https://www.grdev-us.com).

## Status

| Story | What | Status |
|---|---|---|
| AK-0.1 | Repo setup, tests, secret-safe `.gitignore` | ✅ |
| AK-0.2 | Anthropic workspace, key, spend limit, smoke test | ✅ |
| AK-0.3 | Hello Worker: `/health`, JSON errors, request IDs, deploy | ✅ |
| AK-0.4 | CORS and preflight | ⏳ |

## Deployed URLs

| Environment | URL |
|---|---|
| Dev | https://assistant-kit.gulfcoastcorgis.workers.dev |
| Production | _not yet (AK-3.4)_ |

## Requirements

- Node.js 20.6+ (needed for `--env-file`)
- A Cloudflare account, logged in with `npx wrangler login`
- An Anthropic API key from the `assistant-kit` workspace in the Claude Console

## Setup

```bash
npm install
```

Create `.dev.vars` in the repo root. It's gitignored, so it never gets committed:

```
ANTHROPIC_API_KEY=sk-ant-...
```

`.dev.vars` is only used locally. The deployed Worker gets its secrets separately with `npx wrangler secret put <NAME>`.

## Scripts

| Command | What it does |
|---|---|
| `npm test` | Run the unit tests (Vitest) |
| `npm run smoke` | Send one message to Claude to check the key and SDK work |
| `npm run dev` | Run the Worker locally at `http://localhost:8787` |
| `npm run deploy` | Bundle and deploy the Worker to Cloudflare |

The deployed Worker runs on Cloudflare. Nothing needs to be running locally for it to work. Editing code only changes the live Worker after `npm run deploy`.

## API

Every response is JSON and includes a `requestId`, both in the body and in the `X-Request-Id` header. Use it to find a specific request in the logs.

### `GET /health`

```json
{ "ok": true, "version": "0.0.1", "requestId": "..." }
```

### Errors

All errors use the same shape:

```json
{ "error": { "code": "not_found", "message": "..." }, "requestId": "..." }
```

| code | HTTP status | When |
|---|---|---|
| `not_found` | 404 | Unknown route |
| `method_not_allowed` | 405 | Route exists but doesn't accept that method |

_More routes and error codes are added in later stories (`POST /v1/chat` in Epic 1)._

## Quick checks

```bash
BASE=http://localhost:8787   # or the deployed URL
curl -i $BASE/health                # 200
curl -i -X POST $BASE/health        # 405
curl -i $BASE/nope                  # 404
```

## Project layout

```
src/
  adapters/cloudflare/   Cloudflare-specific code: worker.js (routing), http.js (response helpers)
  core/                  Portable engine: no Cloudflare imports, no env access
  sites/                 One profile per website
scripts/smoke.js         First API call / key check
test/                    Vitest tests
evals/                   Quality tests (Epic 5)
widget/                  Embeddable chat widget (Epic 7)
DECISIONS.md             Log of decisions and why
```

## Security notes

- Secrets live only in `.dev.vars` (local) and Wrangler secrets (deployed). Never in code.
- Before committing: `git grep -i --untracked "sk-ant"` should return nothing.
- The Anthropic workspace has a monthly spend limit (see DECISIONS.md).