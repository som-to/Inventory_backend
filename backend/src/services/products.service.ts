import { db } from "../db";

import { eq } from "drizzle-orm";

import { products } from "../db/schema";

// ======= CREATE PRODUCTS=======
// Inserts a new product with the given name, price, and optional stock quantity
// StockQuantity defaults to 0 if not provided
// Returns the newly created product object
export async function createProduct(
  name: string,
  currentPrice: string,
  stockQuantity: number = 0,
) {
  // Inserts INTO products (name, current_price, stock_quantity) VALUES (?,?,?) RETURNING *
  const result = await db
    .insert(products)
    .values({ name, currentPrice, stockQuantity })
    .returning();
  return result[0] ?? null;
}

// ===== CREATE BULK PRODUCTS =======
export async function createBulkProducts(
  productsData: { name: string; currentPrice: string; stockQuantity: number }[],
) {
  const result = await db.insert(products).values(productsData).returning();
  return result;
  // Returns an array of all newly created products
}

// ======= Get ALL PRODUCTS ======
export async function getAllProducts() {
  // SELECT * FROM users
  return db.select().from(products);
}

export async function updateProduct(
  id: number,
  data: {
    name?: string;
    currentPrice?: number;
    stockQuantity?: number;
    categoryId?: number;
  },
) {
  const cleanData = Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  );

  const [updated] = await db
    .update(products)
    .set(cleanData)
    .where(eq(products.id, id))
    .returning();
  return updated;
}
