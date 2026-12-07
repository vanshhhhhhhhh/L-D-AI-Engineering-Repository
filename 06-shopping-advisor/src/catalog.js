// Fictional store catalogue from the brief. All prices are store prices in INR.
export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

const CURRENCY = "INR";

/** "16GB" / "8 GB" / "32gb" -> 16 / 8 / 32; undefined when missing or unparseable. */
export function parseRamGB(ram) {
  if (typeof ram !== "string") return undefined;
  const match = ram.trim().match(/^(\d+(?:\.\d+)?)\s*gb$/i);
  return match ? Number(match[1]) : undefined;
}

export function normaliseName(text) {
  return String(text ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function withAvailability(product) {
  return { ...product, inStock: product.stock > 0, currency: CURRENCY };
}

function findProduct(productName) {
  const query = normaliseName(productName);
  if (!query) return undefined;
  return (
    products.find((p) => normaliseName(p.name) === query) ??
    products.find((p) => normaliseName(p.name).includes(query) || query.includes(normaliseName(p.name)))
  );
}

/** Exact lookup by product name (case/space-insensitive, tolerates partial names). */
export function searchProduct(productName) {
  const product = findProduct(productName);
  if (product) return { found: true, product: withAvailability(product) };

  const words = normaliseName(productName).split(" ").filter(Boolean);
  const suggestions = products
    .filter((p) => words.some((w) => normaliseName(p.name).split(" ").includes(w)))
    .map((p) => p.name);
  return { found: false, productName: String(productName ?? "").trim(), suggestions };
}

/**
 * Deterministic filter: category (case-insensitive), inclusive maxPrice, optional minimum RAM.
 * Out-of-stock items are returned with inStock:false so the caller can disclose them.
 */
export function filterProducts({ category, maxPrice, minRamGB } = {}) {
  const wantedCategory = normaliseName(category);
  const matches = products
    .filter((p) => normaliseName(p.category) === wantedCategory)
    .filter((p) => maxPrice === undefined || p.price <= maxPrice)
    .filter((p) => {
      if (minRamGB === undefined) return true;
      const ram = parseRamGB(p.ram);
      return ram !== undefined && ram >= minRamGB;
    })
    .sort((a, b) => a.price - b.price)
    .map(({ id, name, price, stock, ram }) => ({ id, name, price, stock, inStock: stock > 0, ram }));

  return { category: wantedCategory, maxPrice, minRamGB, currency: CURRENCY, matches, count: matches.length };
}

export function checkStock(productName) {
  const product = findProduct(productName);
  if (!product) return { found: false, productName: String(productName ?? "").trim() };
  const inStock = product.stock > 0;
  return { found: true, name: product.name, stock: product.stock, inStock, availability: inStock ? "in stock" : "out of stock" };
}

/** Bonus: combined price of several selected products, optionally checked against a budget. */
export function calculateBundle(items, budget) {
  const lines = [];
  const unknown = [];
  const unavailable = [];

  for (const item of items ?? []) {
    const product = findProduct(item.productName);
    if (!product) {
      unknown.push(String(item.productName ?? "").trim());
      continue;
    }
    const quantity = item.quantity;
    const inStock = product.stock > 0;
    if (!inStock || quantity > product.stock) unavailable.push(product.name);
    lines.push({ name: product.name, unitPrice: product.price, quantity, lineTotal: product.price * quantity, inStock, stock: product.stock });
  }

  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const result = { lines, total, currency: CURRENCY, unknown, unavailable };
  if (budget !== undefined) {
    result.budget = budget;
    result.withinBudget = total <= budget;
    result.overBy = Math.max(0, total - budget);
  }
  return result;
}
