import { loadEnv, getConfig } from "./config.js";
import { createChatModel } from "./llm.js";
import { createHelpdeskAgent, askAgent } from "./agent.js";
import { createApp } from "./app.js";

loadEnv();
const config = getConfig();
const model = createChatModel(config);
const agent = createHelpdeskAgent({ model });
const app = createApp({ ask: async (prompt) => (await askAgent(agent, prompt)).text });

app.listen(config.port, () => {
  console.log(`University helpdesk agent listening on http://localhost:${config.port}`);
  console.log(`Model: ${config.geminiModel} (API key loaded, not printed). Tool: get_university_information`);
  console.log("POST /helpdesk/chat  { prompt }");
});
