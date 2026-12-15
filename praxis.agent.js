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

// Praxis falls back to this window when a model has none
const DEFAULT_CONTEXT = 128000

// models.json rejects unknown fields and requires maxTokens < contextWindow,
// so only those fields are written, and a limit Praxis would refuse is left out.
function modelEntry(model) {
  const entry = { id: model.id, name: model.name || model.id }
  if (model.context > 0) entry.contextWindow = model.context
  if (model.output > 0 && model.output < (entry.contextWindow || DEFAULT_CONTEXT)) entry.maxTokens = model.output
  return entry
}

export function connect({ gateway, models }) {
  // One object, so disconnecting removes the whole provider rather than
  // leaving an empty one Praxis would refuse to load.
  return {
    "providers.magpie": {
      name: "Magpie",
      baseUrl: gateway.v1,
      apiKey: gateway.key,
      api: "openai-responses",
      models: models.map(modelEntry),
    },
  }
}
