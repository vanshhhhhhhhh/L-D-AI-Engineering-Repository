import { loadEnv, getConfig } from "./config.js";
import { createChatModel } from "./llm.js";
import { createExpenseStore, monthlyBudget } from "./expenses.js";
import { createExpenseTools, createAddExpenseTool } from "./tools.js";
import { createExpenseAgent, askAgent } from "./agent.js";
import { createApp } from "./app.js";

loadEnv();
const config = getConfig();
const model = createChatModel(config);

const store = createExpenseStore();
const readTools = createExpenseTools(store, monthlyBudget);
const writeTools = [...readTools, createAddExpenseTool(store)];

const readOnlyAgent = createExpenseAgent({ model, tools: readTools });
const writeAgent = createExpenseAgent({ model, tools: writeTools });

// Application-level authorization: the write tool only exists for requests that set
// authorizeChanges: true. Model instructions alone are not a permission check.
async function ask(prompt, { authorizeChanges }) {
  const agent = authorizeChanges === true ? writeAgent : readOnlyAgent;
  console.log(`[request] authorizeChanges=${authorizeChanges === true} -> ${authorizeChanges === true ? "write-enabled" : "read-only"} agent`);
  return (await askAgent(agent, prompt)).text;
}

const app = createApp({ ask });

app.listen(config.port, () => {
  console.log(`Smart expense assistant listening on http://localhost:${config.port}`);
  console.log(`Model: ${config.geminiModel} (API key loaded, not printed)`);
  console.log(`Read-only tools: ${readTools.map((t) => t.name).join(", ")}`);
  console.log(`Write tool (only with authorizeChanges:true): ${writeTools.at(-1).name}`);
  console.log("POST /expenses/chat  { prompt, authorizeChanges? }");
});
