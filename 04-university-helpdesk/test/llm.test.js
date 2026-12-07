import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, HumanMessage, ToolMessage } from "@langchain/core/messages";
import { extractFinalText, summariseToolCalls } from "../src/llm.js";

test("extracts plain string content from the final AI message", () => {
  const messages = [new HumanMessage("hi"), new AIMessage("Fees are due on December 5.")];
  assert.equal(extractFinalText(messages), "Fees are due on December 5.");
});

test("extracts and joins text blocks when content is an array", () => {
  const ai = new AIMessage({ content: [{ type: "text", text: "Part one. " }, { type: "text", text: "Part two." }] });
  assert.equal(extractFinalText([ai]), "Part one. Part two.");
});

test("returns an empty string when the last message is not an AI answer", () => {
  assert.equal(extractFinalText([new HumanMessage("hi")]), "");
  assert.equal(extractFinalText([]), "");
  assert.equal(extractFinalText([new ToolMessage({ content: "{}", tool_call_id: "1", name: "x" })]), "");
});

test("returns an empty string when the final AI message only requests tools", () => {
  const ai = new AIMessage({ content: "", tool_calls: [{ name: "get_university_information", args: { topic: "fees" }, id: "1" }] });
  assert.equal(extractFinalText([ai]), "");
});

test("summarises the tool calls and tool results found in the message history", () => {
  const messages = [
    new HumanMessage("When are fees due?"),
    new AIMessage({ content: "", tool_calls: [{ name: "get_university_information", args: { topic: "fees" }, id: "c1" }] }),
    new ToolMessage({ content: '{"found":true}', tool_call_id: "c1", name: "get_university_information" }),
    new AIMessage("December 5."),
  ];
  assert.deepEqual(summariseToolCalls(messages), [
    { name: "get_university_information", args: { topic: "fees" }, result: '{"found":true}' },
  ]);
});
