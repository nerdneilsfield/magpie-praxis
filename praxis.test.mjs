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
  ]).models).toEqual([
    { id: "relay/vendor/model", name: "Example", contextWindow: 262144, maxTokens: 32768 },
    { id: "same", name: "same", contextWindow: 200000 },
    { id: "unknown-window", name: "unknown-window" },
    { id: "bare", name: "bare" },
  ])
})

test("starts new sessions on the provider connect writes", () => {
  expect(agent.prefix).toBe("magpie/")
  expect(Object.keys(connect({ gateway, models: [] }))).toEqual(["providers.magpie"])
})
