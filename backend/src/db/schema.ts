//  Import Drizzle's PostgresSql table-building helpers:
// pgTable - defines a table in PostgresSQL
// serial - auto-incrementing integer primary key
// text - variable-length string column
// timestamp - date and time column
// numeric - decimal number column
// integer - integer number column


import {pgTable, serial, text, timestamp, numeric, integer} from "drizzle-orm/pg-core";

export const user = pgTable('user', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').notNull().default('user'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ========= CATEGORIES TABLE ===========
// Group products into logical categories (e.g., Electronics, Clothing, food)
export const categories = pgTable('categories', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});



// Stores inventory products available for purchase.

export const products = pgTable('products', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    currentPrice: numeric('current_price').notNull(),
    stockQuantity: integer('stock_quantity').notNull().default(0),
    //  OP
    categoryId: integer('category_id').references(() => categories.id),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});



// ====================== ORDERS TABLE ======================
// sTORES customer orders. Each order belongs to one user and can have many items.

export const orders = pgTable('orders', {
    id: serial('id').primaryKey(),
    // Foreign key referncing the user table - ensures the order belongs to a valid user
    userId: integer('user_id').references(() => user.id).notNull(),

    // Total order amount stored as a numeric value for precise calculation
    totalAmount: numeric('total_amount').notNull(),
    status: text('status').notNull().default('pending'),

    // Timestamp of when the order was created (auto-set to current time)
    createdAt: timestamp('created_at').defaultNow().notNull(),
});



// ====================== ORDER ITEMS TABLE ======================
// Stores individual line items within an order (what products and how many)
export const orderItems = pgTable('order_items', {
    // Primary key: auto-incrementing integer
    id: serial('id').primaryKey(),
    // Foreign key referencing the orders table - links this item to a specific order
    orderId: integer('order_id').references(() => orders.id),
    // Foreign key referencing the products table - identifies which product was ordered
    productId: integer('product_id').references(() => products.id),
    // How many units of this product were ordered
    quantity: integer('quantity').notNull(),
    // The Price of the product at the time of purchase (snapshot, since prices may change later)
    priceAtPurchase: numeric('price_at_purchase').notNull(),
});