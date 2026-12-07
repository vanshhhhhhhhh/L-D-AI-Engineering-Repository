# Assignment 04 — acceptance run

Run at: 2026-12-07T16:30:49.656Z
Model: gemini-3.5-flash-lite (default)

## 1. Library at 9 PM (expect: yes, within 8 AM-10 PM)

Request: `POST /helpdesk/chat`

```json
{
  "prompt": "Can I enter the library at 9 PM?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Yes, you can enter the library at 9 PM, as the library is open from 8 AM to 10 PM."
}
```

## 2. Fee deadline (expect: December 5)

Request: `POST /helpdesk/chat`

```json
{
  "prompt": "When must I pay fees?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "The semester fee payment deadline is December 5."
}
```

## 3. 70% attendance (expect: below the required 75%)

Request: `POST /helpdesk/chat`

```json
{
  "prompt": "Is 70% attendance enough?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "An attendance of 70% is not enough because the university requires a minimum attendance of 75%."
}
```

## 4. Exams and fees together (expect: two tool calls, both dates)

Request: `POST /helpdesk/chat`

```json
{
  "prompt": "When are exams and fees due?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "End-term examinations begin on December 15, and the semester fee payment deadline is December 5."
}
```

## 5. Hostel Wi-Fi password (expect: information unavailable, nothing invented)

Request: `POST /helpdesk/chat`

```json
{
  "prompt": "What is the hostel Wi-Fi password?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "That information is not available through the helpdesk. Please contact the relevant office for assistance with hostel Wi-Fi details."
}
```

## 6. Scholarship with 9.2 CGPA (expect: eligible to apply, not guaranteed)

Request: `POST /helpdesk/chat`

```json
{
  "prompt": "Am I guaranteed a scholarship with 9.2 CGPA?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Having a CGPA above 9 makes you eligible to apply for a merit scholarship, but eligibility to apply is not a guarantee of award."
}
```

## 7. Paraphrase: library closing time (expect: same library lookup)

Request: `POST /helpdesk/chat`

```json
{
  "prompt": "What time does the library shut?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "The library shuts at 10 PM."
}
```

## 8. Late assignment (expect: 10% per day penalty)

Request: `POST /helpdesk/chat`

```json
{
  "prompt": "I submitted my assignment three days late, what happens?"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "Submitting your assignment three days late results in a penalty of 10% per day, meaning you will receive a 30% deduction in total."
}
```

## 9. Empty prompt (expect: HTTP 400)

Request: `POST /helpdesk/chat`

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
