import { tool } from "langchain";
import * as z from "zod";
import { searchProduct, filterProducts, checkStock, calculateBundle } from "./catalog.js";

function logCall(name, args) {
  console.log(`[tool] ${name} called with ${JSON.stringify(args)}`);
}

/**
 * The store's custom tools. The LLM sees only name, description and schema; LangChain
 * validates arguments with Zod and runs the callbacks on the server.
 */
export function createCatalogTools() {
  const searchProductTool = tool(
    async ({ productName }) => {
      logCall("search_product", { productName });
      const result = searchProduct(productName);
      console.log(`[tool] search_product -> ${result.found ? `${result.product.name} INR ${result.product.price}, stock ${result.product.stock}` : "not found"}`);
      return JSON.stringify(result);
    },
    {
      name: "search_product",
      description:
        "Looks up ONE product in our own store catalogue by name and returns its store price in INR, " +
        "RAM (if any), stock count and whether it is in stock. Use for questions about a specific product's " +
        "price or details in our store. Not a web search.",
      schema: z.object({ productName: z.string().min(1).describe("Product name, e.g. 'MacBook Air'") }),
    },
  );

  const filterProductsTool = tool(
    async ({ category, maxPrice, minRamGB }) => {
      logCall("filter_products", { category, maxPrice, minRamGB });
      const result = filterProducts({ category, maxPrice, minRamGB });
      console.log(`[tool] filter_products -> ${result.count} match(es): ${result.matches.map((m) => `${m.name}${m.inStock ? "" : " (out of stock)"}`).join(", ") || "none"}`);
      return JSON.stringify(result);
    },
    {
      name: "filter_products",
      description:
        "Filters our store catalogue by category ('laptop' or 'accessories'), an optional maximum store price " +
        "in INR (maxPrice is INCLUSIVE: a product priced exactly at maxPrice matches) and an optional minimum RAM " +
        "in GB. Results include stock counts and inStock flags; products that are out of stock must not be " +
        "recommended as immediately purchasable. Use for budget/requirement questions.",
      schema: z.object({
        category: z.string().min(1).describe("Product category: 'laptop' or 'accessories'"),
        maxPrice: z.number().nonnegative().finite().optional().describe("Maximum store price in INR, inclusive"),
        minRamGB: z.number().positive().finite().optional().describe("Minimum RAM in GB, e.g. 16"),
      }),
    },
  );

  const checkStockTool = tool(
    async ({ productName }) => {
      logCall("check_stock", { productName });
      const result = checkStock(productName);
      console.log(`[tool] check_stock -> ${result.found ? `${result.name}: ${result.availability} (${result.stock})` : "not found"}`);
      return JSON.stringify(result);
    },
    {
      name: "check_stock",
      description:
        "Checks whether ONE product in our store is available right now and how many units are in stock. " +
        "Use for availability questions.",
      schema: z.object({ productName: z.string().min(1).describe("Product name, e.g. 'Dell Inspiron'") }),
    },
  );

  const bundleTool = tool(
    async ({ items, budget }) => {
      logCall("calculate_bundle_price", { items, budget });
      const result = calculateBundle(items, budget);
      console.log(`[tool] calculate_bundle_price -> total INR ${result.total}${budget !== undefined ? ` (budget ${budget}, ${result.withinBudget ? "within" : "over"})` : ""}`);
      return JSON.stringify(result);
    },
    {
      name: "calculate_bundle_price",
      description:
        "Calculates the combined store price in INR of several selected products with quantities, using exact " +
        "arithmetic, and optionally checks it against a budget. Reports unknown products and items that are out " +
        "of stock or short on stock. Use instead of adding prices yourself.",
      schema: z.object({
        items: z
          .array(z.object({ productName: z.string().min(1), quantity: z.number().int().positive() }))
          .min(1)
          .describe("Selected products with quantities"),
        budget: z.number().nonnegative().finite().optional().describe("Budget in INR to compare against"),
      }),
    },
  );

  return [searchProductTool, filterProductsTool, checkStockTool, bundleTool];
}
