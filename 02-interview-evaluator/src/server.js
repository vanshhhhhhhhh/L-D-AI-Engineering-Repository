import { loadEnv, getConfig } from "./config.js";
import { createChatModel, createEvaluator } from "./llm.js";
import { createApp } from "./app.js";

loadEnv();
const config = getConfig();
const llm = createChatModel(config);
const app = createApp({ evaluate: createEvaluator(llm) });

app.listen(config.port, () => {
  console.log(`Interview feedback system listening on http://localhost:${config.port}`);
  console.log(`Model: ${config.geminiModel} via LangChain ChatGoogle (API key loaded, not printed)`);
  console.log("POST /interview/evaluate  { topic, difficulty, question, candidateAnswer, referenceAnswer? }");
});
