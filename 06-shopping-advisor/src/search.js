import { TavilySearch } from "@langchain/tavily";

/** External web search. It cannot see our catalogue or stock; it only retrieves web results. */
export function createSearchTool({ tavilyApiKey }) {
  return new TavilySearch({ maxResults: 5, topic: "general", searchDepth: "basic", tavilyApiKey });
}
