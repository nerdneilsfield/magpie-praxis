import { expect, test } from "bun:test"
import { agent, connect } from "./praxis.agent.js"

const gateway = { url: "http://127.0.0.1:3499", v1: "http://127.0.0.1:3499/v1", key: "magpie-praxis" }
const provider = (models) => connect({ gateway, models })["providers.magpie"]

test("keeps only the fields models.json accepts and the limits Praxis loads", () => {
  expect(provider([
    { id: "relay/vendor/model", name: "Example", context: 262144, output: 32768, images: true, efforts: ["high"] },
    { id: "same", context: 200000, output: 200000 },
    { id: "unknown-window", output: 128000 },
    { id: "bare", context: 0, output: -1 },
    { id: "small", context: 8192 },
  ]).models).toEqual([
    { id: "relay/vendor/model", name: "Example", contextWindow: 262144, maxTokens: 32768 },
    { id: "same", name: "same", contextWindow: 200000, maxTokens: 100000 },
    { id: "unknown-window", name: "unknown-window", maxTokens: 64000 },
    { id: "bare", name: "bare" },
    { id: "small", name: "small", contextWindow: 8192, maxTokens: 4096 },
  ])
})

test("starts new sessions on the provider connect writes", () => {
  expect(agent.prefix).toBe("magpie/")
  expect(Object.keys(connect({ gateway, models: [] }))).toEqual(["providers.magpie"])
})

test("uses the advertised endpoint and converts per-token USD without guessing missing prices", () => {
  const { api, models } = provider([
    { id: "group/a", native_endpoints: ["/v1/chat/completions"], pricing: { prompt: "0.0000003", completion: "0.0000012", input_cache_read: "0.00000003", input_cache_write: "0" } },
    { id: "b", native_endpoints: ["/v1/messages"] },
    { id: "c", native_endpoints: ["/v1/chat/completions", "/v1/responses"] },
  ])
  expect(api).toBe("openai-responses")
  expect(models[0].api).toBe("openai-completions")
  expect(models[0].cost).toEqual({ input: 0.3, output: 1.2, cacheRead: 0.03, cacheWrite: 0 })
  expect(models[1].api).toBe("anthropic-messages")
  expect(models[1].cost).toBeUndefined()
  expect(models[2].api).toBeUndefined()
})

test("enables image discovery without selecting a paid model or setting Fast", () => {
  const route = provider([{ id: "group/chat", images: true }])
  expect(route.magpieImages).toBe(true)
  expect(route.fast).toBeUndefined()
  expect(agent.settings.map(s => s.path)).toEqual(["providers.magpie.fast", "images.default"])
})
