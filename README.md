# Moonshine

**Moonshine - your model routing shell.**

At 3am, routing was a headache: wrong model, slow turns, too much manual steering.
Moonshine fixed that by automatically sending each prompt to the right model.

License: MIT

## What It Does (Plain English)

- If the prompt looks like coding/debugging -> routes to your builder model
- If it looks like planning/architecture -> routes to your architect model
- If you add `[route:main]` -> routes to your main model
- If nothing matches -> keeps your normal default model

## Why This Exists (vs static session routing)

Default OpenClaw behavior is often static per session: one model tends to handle everything unless you manually intervene.
That is fine for simple use, but weak for mixed workloads (quick replies, coding, and strategy in the same day).

Moonshine adds a routing layer on top:

- quick/admin asks can stay lightweight
- build/debug asks get a coding-focused model
- planning asks get a reasoning/planning model

Same agent. Better model fit per task.

## 60-Second Setup

1. Install:

```bash
openclaw plugins install /abs/path/to/hope-model-router-plugin
```

2. Enable:

```bash
openclaw plugins enable hope-model-router
```

3. Restart OpenClaw service:

```bash
sudo systemctl restart openclaw
```

## OpenAI-Compatible Setup

Moonshine does not force one token/provider.
You can set route model/provider using plugin config or environment variables.

If you leave provider unset, Moonshine only overrides the model and keeps your current OpenClaw provider.

Example plugin config (works with any provider id your OpenClaw instance supports):

```json
{
  "plugins": {
    "entries": {
      "hope-model-router": {
        "enabled": true,
        "config": {
          "defaultProvider": "openai-compatible",
          "routes": {
            "main": { "model": "gpt-4o-mini" },
            "builder": { "model": "o4-mini" },
            "architect": { "model": "gpt-4.1" }
          }
        }
      }
    }
  }
}
```

Environment variable option:

```bash
cp .env.example .env
# then set MOONSHINE_* values as needed
```

## Quick Test (Copy/Paste)

```bash
set -a; source /run/secrets/openclaw.env; set +a
openclaw agent --to +10000000091 --message "[route:main] ping" --json
openclaw agent --to +10000000092 --message "[route:forge] fix failing pytest import" --json
openclaw agent --to +10000000093 --message "[route:compass] design tradeoffs" --json
tail -n 20 /var/lib/openclaw/.openclaw/workspaces/main/moonshine/gateway-router.log
```

If the log shows different models for those routes, Moonshine is working.

## Prompt Cheatsheet

Sellable tags (recommended):

- `[route:flash] quick status update`
- `[route:forge] fix docker compose error`
- `[route:compass] compare monolith vs microservices`

Legacy tags (still supported):

- `[route:main]` (same as `flash`)
- `[route:builder]` (same as `forge`)
- `[route:architect]` (same as `compass`)

## When Things Go Weird

- `gateway token mismatch`
  Run this first:
  `set -a; source /run/secrets/openclaw.env; set +a`
- `session file locked`
  Use `--to` test sessions (as shown above), not a busy TUI session.

## Public Repo Safety Checklist

Before pushing public:

```bash
npm run verify
npm run scan-secrets
```

`scan-secrets` blocks common accidental tokens/keys in committed files.

## Optional Config

```json
{
  "plugins": {
    "entries": {
      "hope-model-router": {
        "enabled": true,
        "config": {
          "enabled": true,
          "logPath": "/var/lib/openclaw/.openclaw/workspaces/main/moonshine/gateway-router.log",
          "defaultProvider": "openai-compatible",
          "routes": {
            "main": { "model": "gpt-4o-mini", "provider": "openai-compatible" },
            "builder": { "model": "o4-mini", "provider": "openai-compatible" },
            "architect": { "model": "gpt-4.1", "provider": "openai-compatible" }
          }
        }
      }
    }
  }
}
```
