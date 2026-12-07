import { test } from "node:test";
import assert from "node:assert/strict";
import { getConfig } from "../src/config.js";

test("getConfig requires both GEMINI_API_KEY and TAVILY_API_KEY", () => {
  assert.throws(() => getConfig({}), /GEMINI_API_KEY/);
  assert.throws(() => getConfig({ GEMINI_API_KEY: "g" }), /TAVILY_API_KEY/);
  const config = getConfig({ GEMINI_API_KEY: "g", TAVILY_API_KEY: "t" });
  assert.equal(config.tavilyApiKey, "t");
  assert.equal(config.port, 8086);
  assert.equal(config.geminiModel, "gemini-3.5-flash-lite");
});
