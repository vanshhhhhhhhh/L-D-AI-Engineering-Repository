import { test } from "node:test";
import assert from "node:assert/strict";
import { createCatalogTools } from "../src/tools.js";

const tools = createCatalogTools();
const byName = Object.fromEntries(tools.map((t) => [t.name, t]));

test("creates the three required tools plus the bonus bundle tool with descriptions", () => {
  assert.deepEqual(tools.map((t) => t.name), ["search_product", "filter_products", "check_stock", "calculate_bundle_price"]);
  for (const t of tools) assert.ok(t.description.length > 20, `${t.name} needs a description`);
  assert.match(byName.filter_products.description, /inclusive/i);
  assert.match(byName.filter_products.description, /INR/);
  assert.match(byName.filter_products.description, /stock/i);
});

test("search_product returns the product as JSON", async () => {
  const parsed = JSON.parse(await byName.search_product.invoke({ productName: "MacBook Air" }));
  assert.equal(parsed.found, true);
  assert.equal(parsed.product.price, 90000);
});

test("filter_products applies inclusive maxPrice and minRamGB", async () => {
  const parsed = JSON.parse(await byName.filter_products.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 }));
  assert.deepEqual(parsed.matches.map((m) => m.name), ["ASUS Vivobook", "Dell Inspiron"]);
});

test("filter_products rejects a negative maxPrice and a zero minRamGB through Zod", async () => {
  await assert.rejects(() => byName.filter_products.invoke({ category: "laptop", maxPrice: -1 }));
  await assert.rejects(() => byName.filter_products.invoke({ category: "laptop", minRamGB: 0 }));
});

test("check_stock reports Dell Inspiron as out of stock", async () => {
  const parsed = JSON.parse(await byName.check_stock.invoke({ productName: "Dell Inspiron" }));
  assert.equal(parsed.found, true);
  assert.equal(parsed.availability, "out of stock");
});

test("calculate_bundle_price totals items against a budget", async () => {
  const parsed = JSON.parse(await byName.calculate_bundle_price.invoke({
    items: [{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }],
    budget: 60000,
  }));
  assert.equal(parsed.total, 56500);
  assert.equal(parsed.withinBudget, true);
});

test("calculate_bundle_price rejects a zero quantity and an empty item list through Zod", async () => {
  await assert.rejects(() => byName.calculate_bundle_price.invoke({ items: [{ productName: "Logitech Mouse", quantity: 0 }] }));
  await assert.rejects(() => byName.calculate_bundle_price.invoke({ items: [] }));
});
