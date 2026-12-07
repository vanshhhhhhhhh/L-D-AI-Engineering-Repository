import { test } from "node:test";
import assert from "node:assert/strict";
import {
  products,
  parseRamGB,
  normaliseName,
  searchProduct,
  filterProducts,
  checkStock,
  calculateBundle,
} from "../src/catalog.js";

test("starter catalogue has the six fictional products", () => {
  assert.equal(products.length, 6);
  assert.deepEqual(products.map((p) => p.name), [
    "Lenovo IdeaPad", "ASUS Vivobook", "MacBook Air", "Dell Inspiron", "Logitech Mouse", "Mechanical Keyboard",
  ]);
});

test("parseRamGB reads 16GB and 8 GB and returns undefined otherwise", () => {
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB("8 GB"), 8);
  assert.equal(parseRamGB("32gb"), 32);
  assert.equal(parseRamGB(undefined), undefined);
  assert.equal(parseRamGB("lots"), undefined);
});

test("normaliseName trims, lower-cases and collapses spaces", () => {
  assert.equal(normaliseName("  ASUS   Vivobook "), "asus vivobook");
});

test("searchProduct finds MacBook Air at INR 90,000 by exact name (case-insensitive)", () => {
  const result = searchProduct("macbook air");
  assert.equal(result.found, true);
  assert.equal(result.product.name, "MacBook Air");
  assert.equal(result.product.price, 90000);
  assert.equal(result.product.currency, "INR");
  assert.equal(result.product.inStock, true);
});

test("searchProduct matches a partial name such as 'Vivobook'", () => {
  const result = searchProduct("Vivobook");
  assert.equal(result.found, true);
  assert.equal(result.product.name, "ASUS Vivobook");
});

test("searchProduct returns not-found with suggestions for an unknown product", () => {
  const result = searchProduct("HP Pavilion");
  assert.equal(result.found, false);
  assert.equal(result.productName, "HP Pavilion");
  assert.ok(Array.isArray(result.suggestions));
  const noWords = searchProduct("Zebra");
  assert.deepEqual(noWords.suggestions, []);
});

test("searchProduct reports Dell Inspiron as out of stock", () => {
  const result = searchProduct("Dell Inspiron");
  assert.equal(result.found, true);
  assert.equal(result.product.stock, 0);
  assert.equal(result.product.inStock, false);
});

test("filterProducts laptops with maxPrice 60000 includes the 60000 Dell (inclusive) and excludes MacBook", () => {
  const result = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.deepEqual(result.matches.map((m) => m.name), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(result.count, 3);
  const dell = result.matches.find((m) => m.name === "Dell Inspiron");
  assert.equal(dell.inStock, false);
  assert.equal(dell.stock, 0);
});

test("filterProducts with minRamGB 16 excludes the 8GB Lenovo", () => {
  const result = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
  assert.deepEqual(result.matches.map((m) => m.name), ["ASUS Vivobook", "Dell Inspiron"]);
});

test("filterProducts excludes products without a RAM field when minRamGB is given", () => {
  const result = filterProducts({ category: "accessories", minRamGB: 1 });
  assert.equal(result.count, 0);
  assert.deepEqual(result.matches, []);
});

test("filterProducts matches category case-insensitively and sorts by price ascending", () => {
  const result = filterProducts({ category: "  LAPTOP " });
  assert.deepEqual(result.matches.map((m) => m.price), [45000, 55000, 60000, 90000]);
});

test("filterProducts returns an empty list for an unknown category", () => {
  const result = filterProducts({ category: "tablet" });
  assert.equal(result.count, 0);
});

test("checkStock reports availability for known and unknown products", () => {
  assert.deepEqual(checkStock("Dell Inspiron"), { found: true, name: "Dell Inspiron", stock: 0, inStock: false, availability: "out of stock" });
  assert.deepEqual(checkStock("Logitech Mouse"), { found: true, name: "Logitech Mouse", stock: 20, inStock: true, availability: "in stock" });
  assert.deepEqual(checkStock("Nokia 3310"), { found: false, productName: "Nokia 3310" });
});

test("calculateBundle totals ASUS Vivobook + Logitech Mouse to 56500 within a 60000 budget", () => {
  const result = calculateBundle([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }], 60000);
  assert.equal(result.total, 56500);
  assert.equal(result.currency, "INR");
  assert.equal(result.withinBudget, true);
  assert.equal(result.overBy, 0);
  assert.deepEqual(result.unknown, []);
  assert.deepEqual(result.unavailable, []);
  assert.equal(result.lines.length, 2);
  assert.equal(result.lines[0].lineTotal, 55000);
});

test("calculateBundle reports an over-budget bundle and respects quantity", () => {
  const result = calculateBundle([{ productName: "MacBook Air", quantity: 1 }, { productName: "Logitech Mouse", quantity: 2 }], 60000);
  assert.equal(result.total, 93000);
  assert.equal(result.withinBudget, false);
  assert.equal(result.overBy, 33000);
});

test("calculateBundle lists an out-of-stock product as unavailable", () => {
  const result = calculateBundle([{ productName: "Dell Inspiron", quantity: 1 }]);
  assert.deepEqual(result.unavailable, ["Dell Inspiron"]);
  assert.equal(result.total, 60000);
  assert.equal(result.budget, undefined);
});

test("calculateBundle lists unknown names under unknown and excludes them from the total", () => {
  const result = calculateBundle([{ productName: "Flying Carpet", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }]);
  assert.deepEqual(result.unknown, ["Flying Carpet"]);
  assert.equal(result.total, 1500);
});

test("calculateBundle flags a quantity above the available stock as unavailable", () => {
  const result = calculateBundle([{ productName: "MacBook Air", quantity: 4 }]);
  assert.deepEqual(result.unavailable, ["MacBook Air"]);
});
