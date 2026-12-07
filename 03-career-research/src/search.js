import { TavilySearch } from "@langchain/tavily";

/** One reusable Tavily search tool. It retrieves web information; Gemini interprets it. */
export function createSearchTool({ tavilyApiKey }) {
  return new TavilySearch({
    maxResults: 5,
    topic: "general",
    searchDepth: "basic",
    tavilyApiKey,
  });
}
