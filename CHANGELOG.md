# Changelog

## 0.2.1 - 2026-02-28
- Added sellable route aliases:
  - `flash`/`quick` -> main
  - `forge`/`ship` -> builder
  - `compass`/`strategy` -> architect
- Kept legacy route tags for backward compatibility.
- README now includes a clear "static session vs Moonshine routing" section.

## 0.2.0 - 2026-02-28
- Added provider-agnostic routing:
  - route-specific `model` and optional `provider` overrides
  - optional `defaultProvider`
  - environment variable overrides via `MOONSHINE_*`
- Added `.env.example` for easy user configuration.
- Added secret scanning script `scripts/scan-secrets.sh`.
- Added CI step to run secret scanning before merge.
- Updated README with OpenAI-compatible setup examples and public push checklist.

## 0.1.1 - 2026-02-28
- Rebranded public name to **Moonshine**.
- Added lore line: "the 3am solution to a headache."
- Kept plugin ID as `hope-model-router` for compatibility.

## 0.1.0 - 2026-02-28
- Initial OpenClaw plugin scaffold.
- Added `before_model_resolve` routing for `main`, `builder`, and `architect` routes.
- Added JSONL decision logging.
- Added install, config, and smoke test docs.
