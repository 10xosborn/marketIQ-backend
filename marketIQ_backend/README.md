# MarketIQ Backend

> **Micro-Business Intelligence Platform for Ghana's Informal Traders**

MarketIQ helps market traders (Makola, Kejetia, roadside sellers) track their sales, understand their real profit, and get AI-powered business recommendations.

## Architecture

**Modular Monolith** with Express.js, built for:

- Clean separation of concerns (controllers → services → models)
- Independent AI inference layer with graceful degradation
- Production-ready error handling, logging, and security

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20+ |
| Framework | Express.js 4 |
| Database | MongoDB 7+ with Mongoose 8 |
| AI | Anthropic Claude API |
| Validation | Zod |
| Logging | Winston |
| Security | Helmet, CORS, express-rate-limit, express-mongo-sanitize |

## Quick Start

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Anthropic API key (optional — app works without it in fallback mode)

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env
# Edit .env with your MongoDB URI and Anthropic API key

# 3. Seed the database with demo data
npm run seed

# 4. Start the development server
npm run dev
```

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 5000 | Server port |
| `MONGODB_URI` | **Yes** | localhost:27017 | MongoDB connection string |
| `ANTHROPIC_API_KEY` | No | - | Claude API key (AI features) |
| `CLAUDE_MODEL` | No | claude-3-5-sonnet-20241022 | Claude model to use |
| `CORS_ORIGIN` | No | <http://localhost:3000> | Allowed CORS origin |
| `RATE_LIMIT_MAX` | No | 100 | Requests per 15-minute window |
| `AI_RATE_LIMIT_MAX` | No | 10 | AI requests per hour |

## API Endpoints

### Health & Info

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check + AI status |
| GET | `/api/v1` | API info and available endpoints |

### Users (Onboarding)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/users/onboard` | Create/update user profile |
| GET | `/api/v1/users/me` | Get current user |
| PUT | `/api/v1/users/me` | Update profile |

### Products

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/products` | Add product |
| GET | `/api/v1/products` | List products (with search, filter, pagination) |
| GET | `/api/v1/products/:id` | Get product details |
| PUT | `/api/v1/products/:id` | Update product |
| DELETE | `/api/v1/products/:id` | Remove product (soft-delete) |

### Sales

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/sales` | Record a sale |
| GET | `/api/v1/sales` | List sales (with date range) |
| GET | `/api/v1/sales/daily-summary` | Today's summary |
| GET | `/api/v1/sales/:id` | Sale details |

### Inventory

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/inventory/restock` | Record restock |
| GET | `/api/v1/inventory/movements` | Stock movement history |
| GET | `/api/v1/inventory/alerts` | Restock alerts |

### Analytics (Dashboard)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/analytics/dashboard` | Dashboard stats |
| GET | `/api/v1/analytics/profit-loss` | Profit/loss breakdown |
| GET | `/api/v1/analytics/trends` | Revenue/profit trends |
| GET | `/api/v1/analytics/top-products` | Top performers |

### AI Recommendations

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/ai/demand-prediction` | Demand forecast |
| POST | `/api/v1/ai/price-recommendation` | Optimal pricing |
| POST | `/api/v1/ai/bulk-purchase` | Bulk buy opportunities |
| POST | `/api/v1/ai/business-report` | Credibility report |
| GET | `/api/v1/ai/recommendations` | Past recommendations |

## AI Integration

MarketIQ uses Claude AI for four recommendation engines:

1. **Demand Prediction** — Forecasts how much of a product will sell
2. **Price Recommendation** — Suggests optimal selling prices
3. **Bulk Purchase Advisor** — Identifies bulk buying opportunities
4. **Business Credibility Report** — Generates loan readiness scores

### Graceful Degradation

If Claude API is unavailable or unconfigured, all AI features fallback to statistical calculations (moving averages, cost-plus analysis). The app remains fully functional.

### Cost Control

- AI endpoints rate-limited to **10 requests/hour per user**
- In-memory response caching (24h for predictions, 12h for pricing)
- Recommendations stored in MongoDB to avoid re-querying

## Security

- **Helmet.js** — Secure HTTP headers
- **express-mongo-sanitize** — NoSQL injection prevention
- **HPP** — HTTP parameter pollution protection
- **Rate limiting** — General (100 req/15min) + AI-specific (10 req/hr)
- **Zod validation** — Input validation on every endpoint
- **No error leakage** — Production errors never expose internals

## Project Structure

```
src/
├── config/          # App config, database, logger
├── errors/          # Custom error classes
├── middleware/       # Auth, validation, rate limiting, error handling
├── models/          # Mongoose schemas (User, Product, Sale, etc.)
├── modules/         # Domain modules
│   ├── users/       # Onboarding
│   ├── products/    # Product CRUD
│   ├── sales/       # Sale recording + daily summaries
│   ├── inventory/   # Restock + movement tracking
│   ├── analytics/   # Dashboard + trends
│   └── ai/          # Claude integration + prompts
│       └── prompts/ # Structured prompt templates
├── utils/           # Shared utilities
├── app.js           # Express middleware chain
└── server.js        # Entry point + graceful shutdown
```

## Team

Built for **CBC UG Hackathon 2026** — Track 3: Economic Empowerment & Education

---

*MarketIQ: See your real profit. Make smarter decisions.*
