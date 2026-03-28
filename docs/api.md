# MarketIQ API Documentation

## Base URL
```
http://localhost:5000/api/v1
```

## Authentication
Currently uses a dummy user (no authentication required). All requests are automatically attributed to the demo trader "Ama Mensah".

## Response Format
All responses follow this format:

### Success
```json
{
  "success": true,
  "message": "Description of what happened",
  "data": { /* response payload */ },
  "meta": { /* optional: pagination, etc. */ }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [ /* optional: field-level validation errors */ ]
  }
}
```

## Rate Limits
- **General**: 100 requests per 15-minute window
- **AI endpoints**: 10 requests per hour

Rate limit headers:
- `RateLimit-Limit`: Max requests in window
- `RateLimit-Remaining`: Remaining requests
- `RateLimit-Reset`: Window reset timestamp

---

## Endpoints

### 1. Users / Onboarding

#### POST `/users/onboard`
Create or update user profile during onboarding.

**Request Body:**
```json
{
  "name": "Ama Mensah",
  "phone": "+233201234567",
  "businessName": "Ama's Provisions Store",
  "businessType": "market_trader",
  "location": {
    "market": "Makola Market",
    "city": "Accra",
    "region": "Greater Accra"
  },
  "businessStartDate": "2023-06-15T00:00:00Z",
  "averageMonthlyRevenue": 8500,
  "numberOfEmployees": 1,
  "preferredLanguage": "en"
}
```

**Business Types:** `market_trader`, `shop_owner`, `artisan`, `street_vendor`, `wholesaler`, `other`

---

### 2. Products

#### POST `/products`
Add a new product.

```json
{
  "name": "Premium Rice (5kg)",
  "category": "food",
  "unit": "bags",
  "costPrice": 85,
  "sellingPrice": 110,
  "currentStock": 50,
  "reorderLevel": 15,
  "supplier": {
    "name": "Tema Wholesale",
    "phone": "+233201111111"
  }
}
```

**Units:** `pieces`, `kg`, `grams`, `litres`, `ml`, `bags`, `boxes`, `crates`, `bundles`, `yards`, `metres`, `dozen`, `other`

#### GET `/products?category=food&search=rice&page=1&limit=20&sortBy=createdAt&sortOrder=desc`
List products with optional filters.

---

### 3. Sales

#### POST `/sales`
Record a sale. Automatically:
- Validates sufficient stock
- Calculates profit/loss
- Deducts stock
- Creates inventory audit trail

```json
{
  "productId": "65a1b2c3d4e5f6a7b8c9d0e2",
  "quantity": 5,
  "unitSellingPrice": 115,
  "notes": "Bulk customer discount"
}
```

**Response includes:**
```json
{
  "success": true,
  "data": {
    "quantity": 5,
    "unitCostPrice": 85,
    "unitSellingPrice": 115,
    "totalRevenue": 575,
    "totalCost": 425,
    "profit": 150,
    "profitMargin": 26.09,
    "product": {
      "name": "Premium Rice (5kg)",
      "remainingStock": 45,
      "stockStatus": "in_stock"
    }
  }
}
```

#### GET `/sales/daily-summary?date=2026-03-28`
Get today's (or a specific date's) sales summary with per-product breakdown.

---

### 4. Inventory

#### POST `/inventory/restock`
Record a restock purchase.

```json
{
  "productId": "65a1b2c3d4e5f6a7b8c9d0e2",
  "quantity": 100,
  "unitCost": 82,
  "notes": "Bought from Tema wholesale"
}
```

#### GET `/inventory/alerts`
Get restock alerts. Returns products sorted by urgency:
- `critical` — Out of stock
- `high` — Below reorder level or ≤3 days until stockout
- `medium` — ≤7 days until stockout

---

### 5. Analytics

#### GET `/analytics/dashboard?period=30d`
Dashboard overview with growth indicators.

**Periods:** `today`, `7d`, `30d`, `90d`

#### GET `/analytics/profit-loss?startDate=2026-02-01&endDate=2026-03-01&groupBy=day`
Profit/loss breakdown grouped by day/week/month.

#### GET `/analytics/trends?period=30d&metric=revenue`
Time-series data for charting.

**Metrics:** `revenue`, `profit`, `transactions`, `items_sold`

#### GET `/analytics/top-products?period=30d&sortBy=profit&limit=10`
Top-performing products ranked by revenue, profit, or volume.

---

### 6. AI Recommendations 🤖

All AI endpoints are rate-limited to 10 requests/hour.

#### POST `/ai/demand-prediction`
Get demand forecast for a product.

```json
{ "productId": "65a1b2c3d4e5f6a7b8c9d0e2" }
```

**Response includes:**
- Predicted demand (7/14/30 days)
- Trend direction and strength
- Confidence score
- Reasoning and assumptions (transparency)
- Actionable insight

#### POST `/ai/price-recommendation`
Get optimal pricing suggestion.

```json
{ "productId": "65a1b2c3d4e5f6a7b8c9d0e2" }
```

**Response includes:**
- Current price analysis (verdict: underpriced/overpriced/optimal)
- Recommended price and range
- Projected profit impact

#### POST `/ai/bulk-purchase`
Get bulk purchase opportunities across all products. No request body needed.

**Response includes:**
- Products to buy in bulk (what, how much, when)
- Estimated savings
- Overall strategy

#### POST `/ai/business-report`
Generate a business credibility report.

```json
{ "periodDays": 30 }
```

**Response includes:**
- Loan readiness score (0-100)
- Scoring factors breakdown
- Strengths and weaknesses
- Professional business narrative
- Improvement plan

#### GET `/ai/recommendations?type=demand_prediction&limit=10`
List past AI recommendations.

---

## Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | Input validation failed |
| `INVALID_ID` | 400 | Malformed MongoDB ObjectId |
| `INSUFFICIENT_STOCK` | 400 | Not enough stock for sale |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Duplicate resource |
| `RATE_LIMIT_EXCEEDED` | 429 | General rate limit hit |
| `AI_RATE_LIMIT_EXCEEDED` | 429 | AI-specific rate limit |
| `AI_SERVICE_UNAVAILABLE` | 503 | Claude API is unavailable |
| `INTERNAL_ERROR` | 500 | Server error |
