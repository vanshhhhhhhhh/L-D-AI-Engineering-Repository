import { loadEnv, getConfig } from "./config.js";
import { createChatModel } from "./llm.js";
import { createCatalogTools } from "./tools.js";
import { createSearchTool } from "./search.js";
import { createShoppingAgent, askAgent } from "./agent.js";
import { createApp } from "./app.js";

loadEnv();
const config = getConfig();
const model = createChatModel({ ...config, maxOutputTokens: 1536 });
const tools = createCatalogTools();
const searchTool = createSearchTool(config);
const agent = createShoppingAgent({ model, tools, searchTool });
const app = createApp({ ask: async (prompt) => (await askAgent(agent, prompt)).text });

app.listen(config.port, () => {
  console.log(`Shopping advisor agent listening on http://localhost:${config.port}`);
  console.log(`Model: ${config.geminiModel} (API keys loaded, not printed)`);
  console.log(`Tools: ${[...tools, searchTool].map((t) => t.name).join(", ")}`);
  console.log("POST /shopping/chat  { prompt }");
});
