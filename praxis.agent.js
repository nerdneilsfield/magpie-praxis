// Praxis keeps custom providers in ~/.config/praxis/models.json and the model
// a new session starts on in ~/.config/praxis/config.toml as [model].name,
// written <provider>/<id>. connect owns the "magpie" provider in models.json;
// startup writes "magpie/<magpie model id>" into config.toml. Praxis looks a
// model up by that whole key, so magpie ids that contain "/" work as they are.
export const agent = {
  id: "praxis",
  name: "Praxis",
  bin: "praxis",
  dir: "~/.config/praxis",
  config: "~/.config/praxis/models.json",
  format: "json",
  prefix: "magpie/",
  startup: {
    config: "~/.config/praxis/config.toml",
    format: "toml",
    model: "model.name",
  },
  settings: [
    {
      key: "fast", type: "toggle", path: "providers.magpie.fast", default: false,
      label: "Request Fast by default", labels: { zh: "默认请求 Fast" },
      hint: "Magpie chat models only. May cost extra. Override in Praxis with /fast off.",
      hints: { zh: "仅用于 Magpie 聊天模型，可能额外收费。当前会话可用 /fast off 关闭。" },
    },
    {
      key: "image-model", type: "text", path: "images.default",
      label: "Default image model", labels: { zh: "默认生图模型" },
      hint: "Praxis-wide. Use the full ID, e.g. magpie/group/art. Generation may cost extra.",
      hints: { zh: "对整个 Praxis 生效。填写完整 ID，如 magpie/group/art。生图可能额外收费。" },
    },
  ],
  // Praxis's global files. Its mcp.json is Pi's: mcpServers of
  // command/args/env/cwd or url/headers, with "type" only stdio or
  // streamable-http, and timeout in seconds. Command Code's format writes
  // that shape (its "transport" key Praxis ignores, and infers the type from
  // url), never an SSE server, and no timeout; Claude's would write SSE
  // servers Praxis can't load and timeouts in milliseconds.
  library: {
    instructions: "~/.config/praxis/AGENTS.md",
    mcp: "~/.config/praxis/mcp.json",
    mcpFormat: "commandcode",
    skills: "~/.config/praxis/skills",
  },
  // Praxis sends User-Agent praxis/<version>
  ua: ["praxis"],
  notice: "New Praxis sessions start on this model; /model in Praxis still switches. 新开的 Praxis 会话从这个模型开始；Praxis 里的 /model 仍可切换。",
}

// Match the reserve used by the Praxis catalog. Small windows cannot use
// the 16K default, even when the gateway has no separate output limit.
const DEFAULT_CONTEXT = 128000
const DEFAULT_RESERVE = 16384

function modelEntry(model) {
  const entry = { id: model.id, name: model.name || model.id }
  const window = model.context > 0 ? model.context : DEFAULT_CONTEXT
  if (model.context > 0) entry.contextWindow = window
  if (model.output > 0 || window < 2 * DEFAULT_RESERVE) {
    entry.maxTokens = Math.min(model.output > 0 ? model.output : DEFAULT_RESERVE, Math.floor(window / 2), 128000)
  }

  const endpoints = model.native_endpoints || []
  if (!endpoints.includes("/v1/responses")) {
    if (endpoints.includes("/v1/messages")) entry.api = "anthropic-messages"
    else if (endpoints.includes("/v1/chat/completions")) entry.api = "openai-completions"
  }

  // Magpie quotes USD per token. Praxis expects USD per million tokens.
  if (model.pricing) {
    const cost = {}
    for (const [key, field] of [
      ["prompt", "input"], ["completion", "output"],
      ["input_cache_read", "cacheRead"], ["input_cache_write", "cacheWrite"],
    ]) {
      const price = model.pricing[key]
      if (price != null) cost[field] = Number(price + "e6")
    }
    if (Object.keys(cost).length) entry.cost = cost
  }
  return entry
}

export function connect({ gateway, models }) {
  // Keep disconnect scoped to our provider. Praxis merges the image catalog
  // with the user's own gateways and discovers image IDs only on demand.
  return {
    "providers.magpie": {
      name: "Magpie",
      baseUrl: gateway.v1,
      apiKey: gateway.key,
      api: "openai-responses",
      magpieImages: true,
      models: models.map(modelEntry),
    },
  }
}
