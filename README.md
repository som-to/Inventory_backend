# Inventory Management API

The back end of an inventory system for businesses that need to track products and orders. It is a REST API for products, users and admin login, on a PostgreSQL database.

This is a group project and still in progress. Working today: listing, bulk adding and updating products, creating users, and logging in.

**Built with** TypeScript, Node.js, Express 5, PostgreSQL, Drizzle ORM and pnpm.

## Adding many products at once

`POST /api/products` takes a list. Every product is checked before anything is saved. If one fails, nothing is saved, and the reply says which one and why.

```http
POST /api/products
Content-Type: application/json

[
  { "name": "Rice, 50 kg", "currentPrice": 78000, "stockQuantity": 40 },
  { "name": "Vegetable oil, 5 L", "currentPrice": -1 }
]
```

```json
{
  "error": "Validation failed for some products",
  "failedItems": [
    {
      "index": 1,
      "product": { "name": "Vegetable oil, 5 L", "currentPrice": -1 },
      "error": "currentPrice must be a valid non-negative number"
    }
  ]
}
```

## Run it locally

You need Node.js 22 or newer, pnpm 11 and a PostgreSQL database.

```bash
git clone https://github.com/som-to/Inventory_backend.git
cd Inventory_backend/backend
pnpm install
cp .env.example .env     # then fill in your own values
pnpm db:migrate          # creates the tables
pnpm seed:admin          # creates the first admin from the ADMIN_ values
pnpm dev                 # starts on http://localhost:3000
```

Open http://localhost:3000/health to check that the API can reach the database.

## Endpoints

| Method and path | What it does |
|---|---|
| `GET /` | Confirms the server is running |
| `GET /health` | Confirms the database is connected |
| `GET /api/products` | Lists all products |
| `POST /api/products` | Adds a list of products |
| `PATCH /api/products/:id` | Updates a product's name, price, stock or category |
| `POST /api/users` | Creates a user from an email address |
| `POST /api/auth/login` | Checks email and password, returns an access token (15 minutes) and a refresh token (7 days) |

## Database

Five tables: `user`, `categories`, `products`, `orders` and `order_items`. Each order item has its own price field, so later price changes do not alter past orders.

## Project structure

```
backend/
  src/
    routes/        URLs
    controllers/   request checks and replies
    services/      database queries and login logic
    db/            connection and table definitions
    middleware/    error handling
    lib/           error and reply helpers
    scripts/       seed-admin
  drizzle/         database migrations
```

## Still to build

- `POST /api/auth/register` checks the details but does not create the account or reply yet.
- Product and user endpoints do not ask for a login yet, so do not put this online as it is.
- Categories and orders have tables but no endpoints.
- There are no automated tests.

## Contributors

Group project. The Git history credits [Chijioke Somtochukwu Franklyn](https://github.com/som-to) and [Ibraheem Omikunle](https://github.com/ibraheem82).
