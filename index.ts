import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk";

type RouteKey = "main" | "builder" | "architect";

type RouteConfig = {
  model?: string;
  provider?: string;
};

type RouterConfig = {
  enabled?: boolean;
  logPath?: string;
  defaultProvider?: string;
  routes?: Partial<Record<RouteKey, RouteConfig>>;
};

type RouteDecision = {
  provider?: string;
  model: string;
  reason: string;
  route: RouteKey;
};

const DEFAULT_LOG =
  "/var/lib/openclaw/.openclaw/workspaces/main/moonshine/gateway-router.log";

const CODE_HINTS = [
  "fix ",
  "patch ",
  "implement ",
  "refactor ",
  "debug ",
  "stack trace",
  "pytest",
  "lint",
  "docker",
  "compose ",
  "build ",
  "ci ",
  "test failure",
];

const ARCH_HINTS = [
  "architecture",
  "design doc",
  "tradeoff",
  "roadmap",
  "system design",
  "migration strategy",
  "risk analysis",
];

function hasAny(haystack: string, needles: string[]): boolean {
  return needles.some((needle) => haystack.includes(needle));
}

function firstSet(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    if (value && value.trim()) return value.trim();
  }
  return undefined;
}

function resolveRouteConfig(
  cfg: RouterConfig,
  route: RouteKey,
): RouteConfig {
  const routeCfg = cfg.routes?.[route];
  const upper = route.toUpperCase();
  return {
    model: firstSet(
      routeCfg?.model,
      process.env[`MOONSHINE_${upper}_MODEL`],
      route === "builder"
        ? "gpt-5.2-codex"
        : route === "architect"
          ? "gpt-5.2"
          : "gpt-5-mini",
    ),
    provider: firstSet(
      routeCfg?.provider,
      process.env[`MOONSHINE_${upper}_PROVIDER`],
      cfg.defaultProvider,
      process.env.MOONSHINE_PROVIDER,
    ),
  };
}

function decide(
  prompt: string,
  cfg: RouterConfig,
): RouteDecision | undefined {
  const p = prompt.toLowerCase();

  const isMain =
    p.includes("[route:main]") ||
    p.includes("[route:flash]") ||
    p.includes("[route:quick]");
  const isBuilder =
    p.includes("[route:builder]") ||
    p.includes("[route:forge]") ||
    p.includes("[route:ship]");
  const isArchitect =
    p.includes("[route:architect]") ||
    p.includes("[route:compass]") ||
    p.includes("[route:strategy]");

  if (isMain) {
    const route = resolveRouteConfig(cfg, "main");
    return {
      route: "main",
      provider: route.provider,
      model: route.model || "gpt-5-mini",
      reason: "main-route",
    };
  }

  if (isBuilder || hasAny(p, CODE_HINTS)) {
    const route = resolveRouteConfig(cfg, "builder");
    return {
      route: "builder",
      provider: route.provider,
      model: route.model || "gpt-5.2-codex",
      reason: "builder-route",
    };
  }

  if (isArchitect || hasAny(p, ARCH_HINTS)) {
    const route = resolveRouteConfig(cfg, "architect");
    return {
      route: "architect",
      provider: route.provider,
      model: route.model || "gpt-5.2",
      reason: "architect-route",
    };
  }

  return undefined;
}

function writeLog(path: string, line: string): void {
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, `${line}\n`, "utf8");
}

export default function register(api: OpenClawPluginApi) {
  const cfg = (api.pluginConfig ?? {}) as RouterConfig;
  const enabled = cfg.enabled !== false;
  const logPath = cfg.logPath || DEFAULT_LOG;

  api.on("before_model_resolve", (event, ctx) => {
    if (!enabled) return;

    const decision = decide(event.prompt || "", cfg);
    if (!decision) return;

    const payload = {
      ts: new Date().toISOString(),
      plugin: "hope-model-router",
      routeKey: decision.route,
      route: decision.reason,
      provider: decision.provider || null,
      model: decision.model,
      sessionKey: ctx.sessionKey,
      agentId: ctx.agentId,
      promptPreview: String(event.prompt || "").slice(0, 180),
    };

    try {
      writeLog(logPath, JSON.stringify(payload));
    } catch (err) {
      api.logger.warn?.(`hope-model-router log write failed: ${String(err)}`);
    }

    if (decision.provider) {
      return {
        providerOverride: decision.provider,
        modelOverride: decision.model,
      };
    }

    return {
      modelOverride: decision.model,
    };
  });
}
