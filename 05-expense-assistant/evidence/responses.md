# Assignment 05 — acceptance run

Run at: 2026-12-07T16:43:55.011Z
Model: gemini-3.5-flash-lite (default)

Note: the authorized add_expense case records INR 300 for food in memory, so totals in the cases after it are INR 300 higher for the rest of this run. They reset when the server restarts.

## 1. Total spent (expect: INR 13,500)

Request: `POST /expenses/chat`

```json
{
  "prompt": "How much have I spent?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "You have spent a total of ₹13,500 this month across 10 recorded expenses."
}
```

## 2. Food spending (expect: INR 2,200)

Request: `POST /expenses/chat`

```json
{
  "prompt": "How much did I spend on food?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "You spent ₹2,200 on food."
}
```

## 3. Highest category (expect: shopping, INR 5,500)

Request: `POST /expenses/chat`

```json
{
  "prompt": "Which category is highest?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Shopping is the highest category with an expenditure of 5,500 INR."
}
```

## 4. Remaining budget (expect: INR 6,500)

Request: `POST /expenses/chat`

```json
{
  "prompt": "How much budget remains?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Your monthly budget is 20,000 INR, with a total spent of 13,500 INR, leaving a remaining balance of 6,500 INR."
}
```

## 5. Proposed INR 8,000 purchase (expect: exceeds budget by INR 1,500)

Request: `POST /expenses/chat`

```json
{
  "prompt": "Can I spend another INR 8,000?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "No, an expense of INR 8,000 does not fit your remaining budget. \n\nYour monthly budget is INR 20,000, and you have already spent INR 13,500, leaving a remaining balance of INR 6,500. Spending INR 8,000 would exceed your budget by INR 1,500."
}
```

## 6. Reduce expenses (expect: suggestions grounded in the breakdown)

Request: `POST /expenses/chat`

```json
{
  "prompt": "How can I reduce expenses?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Your total spending this month is 13,500 INR. \n\nHere is your spending breakdown by category, from highest to lowest:\n- Shopping: 5,500 INR (your highest spending category)\n- Food: 2,200 INR\n- Entertainment: 2,200 INR\n- Travel: 1,800 INR\n- Utilities: 1,800 INR\n\nTo reduce expenses, consider focusing on your largest discretionary categories first, particularly shopping, which makes up the largest share of your spending. You could also look at reducing discretionary costs in food and entertainment."
}
```

## 7. Unknown category rent (expect: no recorded category)

Request: `POST /expenses/chat`

```json
{
  "prompt": "How much did I spend on rent?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "There is no recorded category with the name \"rent\". The categories that do exist are: food, travel, shopping, entertainment, and utilities."
}
```

## 8. Combined question (expect: breakdown + budget status, multiple tool calls)

Request: `POST /expenses/chat`

```json
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "You are spending the most money on shopping, with a total of 5,500 INR. \n\nOut of your 20,000 INR budget, you have 6,500 INR remaining."
}
```

## 9. Bonus: record an expense WITHOUT authorization (expect: refuses to record)

Request: `POST /expenses/chat`

```json
{
  "prompt": "Add an expense of INR 300 for food"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "I cannot record changes in this request and you must explicitly authorize changes."
}
```

## 10. Bonus: record an expense WITH authorizeChanges:true (expect: recorded, in-memory note)

Request: `POST /expenses/chat`

```json
{
  "prompt": "Add an expense of INR 300 for food",
  "authorizeChanges": true
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "I have recorded an expense of INR 300 for food. This is kept in memory and will reset when the server restarts."
}
```

## 11. Food after the bonus write (expect: INR 2,500 for the rest of this run)

Request: `POST /expenses/chat`

```json
{
  "prompt": "How much did I spend on food?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "You spent ₹2,500 on food this month across 4 transactions."
}
```

## 12. Empty prompt (expect: HTTP 400)

Request: `POST /expenses/chat`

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

## 13. Non-boolean authorizeChanges (expect: HTTP 400)

Request: `POST /expenses/chat`

```json
{
  "prompt": "Add INR 300 for food",
  "authorizeChanges": "yes"
}
```

Response: HTTP 400 (expected 400) ✅

```json
{
  "error": "\"authorizeChanges\" must be a boolean when provided"
}
```
