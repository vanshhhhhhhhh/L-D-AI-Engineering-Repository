import { loadEnv, getConfig } from "./config.js";
import { createChatModel } from "./llm.js";
import { createSearchTool } from "./search.js";
import { createCareerAgent, askAgent } from "./agent.js";
import { formatProfile } from "./profile.js";
import { createApp } from "./app.js";

loadEnv();
const config = getConfig();
const model = createChatModel({ ...config, maxOutputTokens: 3072 });
const searchTool = createSearchTool(config);
const agent = createCareerAgent({ model, searchTool });
const app = createApp({
  analyze: async (profile) => (await askAgent(agent, formatProfile(profile))).text,
});

app.listen(config.port, () => {
  console.log(`Career research assistant listening on http://localhost:${config.port}`);
  console.log(`Model: ${config.geminiModel} (API keys loaded, not printed). Tool: tavily_search`);
  console.log("POST /career/analyze  { targetRole, currentSkills[], experienceLevel, location, weeksAvailable? }");
});
