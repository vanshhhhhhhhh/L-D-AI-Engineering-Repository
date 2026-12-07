import { loadEnv, getConfig } from "./config.js";
import { createGeminiClient } from "./gemini.js";
import { createApp } from "./app.js";

loadEnv();
const config = getConfig();
const gemini = createGeminiClient(config);
const app = createApp({ generateText: gemini.generateText });

app.listen(config.port, () => {
  console.log(`Customer support assistant listening on http://localhost:${config.port}`);
  console.log(`Model: ${gemini.model} (API key loaded, not printed)`);
  console.log("POST /support/reply  { customerName, complaint, tone }");
});
