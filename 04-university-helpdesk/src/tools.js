import { tool } from "langchain";
import * as z from "zod";
import { lookupUniversityInformation, listTopics } from "./university.js";

/**
 * The one custom tool for this assignment. The LLM only sees the name, description and
 * schema; LangChain validates the arguments with Zod and runs the callback on the server.
 */
export const universityInformationTool = tool(
  async ({ topic }) => {
    console.log(`[tool] get_university_information called with topic=${JSON.stringify(topic)}`);
    const result = lookupUniversityInformation(topic);
    console.log(`[tool] get_university_information -> ${result.found ? `found "${result.topic}"` : "not found"}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Retrieves the university's official information for one topic. " +
      `Known topics: ${listTopics().join(", ")}. ` +
      "Returns {found: true, topic, information} or {found: false, availableTopics}. " +
      "Call it once per topic the user asks about; it is the only source of university facts.",
    schema: z.object({
      topic: z
        .string()
        .describe(`The topic to look up, one of: ${listTopics().join(", ")}. Use the closest topic name.`),
    }),
  },
);
