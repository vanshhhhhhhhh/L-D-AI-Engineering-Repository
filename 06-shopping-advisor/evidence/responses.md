# Assignment 06 — acceptance run

Run at: 2026-12-07T16:45:40.554Z
Model: gemini-3.5-flash-lite (default)

## 1. Price of MacBook Air (expect: internal lookup, INR 90,000)

Request: `POST /shopping/chat`

```json
{
  "prompt": "Price of MacBook Air?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Our store price for the MacBook Air is ₹90,000 (INR). It has 16GB RAM and is currently in stock (3 units available)."
}
```

## 2. Laptops under or equal to INR 60,000 (expect: Lenovo, ASUS and Dell with stock disclosed)

Request: `POST /shopping/chat`

```json
{
  "prompt": "Which laptops do you have under or equal to INR 60,000?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Here are the laptops available in our store under or equal to INR 60,000 based on our catalogue:\n\n* **Lenovo IdeaPad**\n  * **Store Price:** INR 45,000\n  * **RAM:** 8GB\n  * **Stock Status:** In stock (8 units available)\n\n* **ASUS Vivobook**\n  * **Store Price:** INR 55,000\n  * **RAM:** 16GB\n  * **Stock Status:** In stock (5 units available)\n\n* **Dell Inspiron**\n  * **Store Price:** INR 60,000\n  * **RAM:** 16GB\n  * **Stock Status:** Out of stock (0 units available)\n\n**Recommendation:** \nIf you want to purchase a laptop right away, the **Lenovo IdeaPad** (INR 45,000) and **ASUS Vivobook** (INR 55,000) are both in stock and meet your budget. The Dell Inspiron matches your maximum budget of INR 60,000, but it is currently out of stock."
}
```

## 3. Is Dell Inspiron available? (expect: out of stock)

Request: `POST /shopping/chat`

```json
{
  "prompt": "Is the Dell Inspiron available?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "The Dell Inspiron is currently out of stock in our store, with 0 units available."
}
```

## 4. Available 16GB laptop within INR 60,000 (expect: ASUS Vivobook)

Request: `POST /shopping/chat`

```json
{
  "prompt": "Recommend an available laptop with at least 16GB RAM within INR 60,000."
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Based on your requirements, here are the matching laptops from our store:\n\n* **ASUS Vivobook**\n  * **Our store price:** INR 55,000\n  * **RAM:** 16GB\n  * **Availability:** In stock (5 units available)\n\n* **Dell Inspiron**\n  * **Our store price:** INR 60,000\n  * **RAM:** 16GB\n  * **Availability:** Out of stock\n\n**Recommendation:**\nI recommend the **ASUS Vivobook** for INR 55,000. It meets your 16GB RAM requirement, fits comfortably within your INR 60,000 budget, and is currently in stock and ready to purchase."
}
```

## 5. API-contract example (expect: ASUS Vivobook in stock, Dell out of stock)

Request: `POST /shopping/chat`

```json
{
  "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Here are the laptops in our store that fit your budget (up to 60,000 INR) and RAM requirement (at least 16GB):\n\n1. **ASUS Vivobook**\n   - **Store Price:** 55,000 INR\n   - **RAM:** 16GB\n   - **Stock Status:** In stock (5 units available)\n\n2. **Dell Inspiron**\n   - **Store Price:** 60,000 INR\n   - **RAM:** 16GB\n   - **Stock Status:** Out of stock (0 units available)\n\n**Recommendation:**\nI recommend the **ASUS Vivobook**. It is well within your budget at 55,000 INR, features 16GB of RAM suitable for software engineering studies, and is currently in stock and ready to purchase immediately."
}
```

## 6. Compare ASUS Vivobook with online prices (expect: internal tool + Tavily, labelled prices, URLs, model-variant caveat)

Request: `POST /shopping/chat`

```json
{
  "prompt": "Compare the ASUS Vivobook in your store with online prices."
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "**Store Details:**\n- **Our store price:** ₹55,000 (ASUS Vivobook, 16GB RAM)\n- **Stock status:** In stock (5 units available)\n\n**External Online Prices:**\n- **ASUS India E-shop:** Varies by specific model configuration. For example, various Vivobook models and configurations range from promotional/sale prices of around ₹30,990 (such as the Vivobook Go 15 OLED) up to ₹1,14,990+ for high-end OLED and Core Ultra models (Source: [ASUS India E-shop](https://www.asus.com/in/content/eshop-everyday-laptops)).\n- **Flipkart & Amazon:** General online retail prices for various ASUS Vivobook configurations range from roughly ₹53,990 to ₹1,00,000+ depending on the processor, storage, and generation (Sources: [Flipkart](https://www.flipkart.com/asus-vivobook-15-intel-core-i7-13th-gen-16-gb-1-tb-ssd-windows-11-home-16-gb-graphics-x1502va-bq1298ws-laptop/p/itmbd7fa195072b0), [CashKaro](https://www.cashkr.com/articles/asus-vivobook-15-2026-price-in-india)).\n\n*Note on comparison:* This price comparison may not be like-for-like, as our store catalogue lists a general ASUS Vivobook with 16GB RAM, whereas external retail listings span diverse model series (Vivobook 14, 15, 16, S-series, Go), generations, storage sizes, and processor variants.\n\n**Recommendation:** \nOur store offers the ASUS Vivobook (16GB RAM) for ₹55,000, which sits competitively in the mid-range compared to similar online configurations. Since it is currently in stock with 5 units available, it is ready for immediate purchase if it matches your spec requirements."
}
```

## 7. Laptop and accessories within INR 60,000 (expect: multiple lookups, budget-aware suggestion)

Request: `POST /shopping/chat`

```json
{
  "prompt": "I want a laptop and some accessories within INR 60,000 in total. What can you suggest?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Here are the available in-stock options for a laptop and accessories within your budget of INR 60,000 (note that the Dell Inspiron is currently out of stock, so it cannot be purchased right now):\n\n**Store Facts (Laptops):**\n* **Lenovo IdeaPad:** Our store price is INR 45,000 (8GB RAM, 8 units in stock).\n* **ASUS Vivobook:** Our store price is INR 55,000 (16GB RAM, 5 units in stock).\n\n**Store Facts (Accessories):**\n* **Logitech Mouse:** Our store price is INR 1,500 (20 units in stock).\n* **Mechanical Keyboard:** Our store price is INR 3,500 (12 units in stock).\n\n**Suggested Bundles (All in stock and within your INR 60,000 budget):**\n1. **Lenovo IdeaPad + Mechanical Keyboard:** Total store price is **INR 48,500**.\n2. **ASUS Vivobook + Logitech Mouse:** Total store price is **INR 56,500**.\n3. **Lenovo IdeaPad + Logitech Mouse:** Total store price is **INR 46,500**.\n\n**Recommendation:**\nIf you need higher RAM (16GB), go with the **ASUS Vivobook and Logitech Mouse bundle (INR 56,500)**. If you prefer to save more and are comfortable with 8GB RAM, the **Lenovo IdeaPad paired with either the Mechanical Keyboard or Logitech Mouse** offers great value."
}
```

## 8. Bonus bundle (expect: calculate_bundle_price, INR 60,000 within 65,000)

Request: `POST /shopping/chat`

```json
{
  "prompt": "What would ASUS Vivobook plus a Logitech Mouse and a Mechanical Keyboard cost, within 65000?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "**Store Facts:**\n- **ASUS Vivobook** (Laptop, 16GB RAM): ₹55,000 (In stock: 5 units)\n- **Logitech Mouse** (Accessories): ₹1,500 (In stock: 20 units)\n- **Mechanical Keyboard** (Accessories): ₹3,500 (In stock: 12 units)\n\n**Bundle Cost:**\n- **Total Store Price:** ₹60,000\n- **Budget:** ₹65,000\n- **Status:** Within your budget (under budget by ₹5,000). All items are currently in stock.\n\n**Recommendation:**\nYou can purchase the ASUS Vivobook along with the Logitech Mouse and Mechanical Keyboard for a combined total of ₹60,000, which fits comfortably within your ₹65,000 budget."
}
```

## 9. What is an operating system? (expect: direct answer, no tools)

Request: `POST /shopping/chat`

```json
{
  "prompt": "What is an operating system?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "An operating system is the core software that manages a computer's hardware and software resources. It acts as an intermediary between users and computer hardware, handling tasks such as managing memory, controlling input and output devices, running applications, and providing a user interface. Examples include Microsoft Windows, macOS, Linux, Android, and iOS."
}
```

## 10. Empty prompt (expect: HTTP 400)

Request: `POST /shopping/chat`

```json
{
  "prompt": ""
}
```

Response: HTTP 400 (expected 400) ✅

```json
{
  "error": "\"prompt\" must be a non-empty string"
}
```
