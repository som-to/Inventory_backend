

import { drizzle } from 'drizzle-orm/node-postgres';

import { Pool } from 'pg';
import 'dotenv/config';

// Import all table definition from the local schema file.

// The 'as schema' alias groups them so Drizzle can map table names to their definitions
import * as schema from './schema';


// * Create a new connection pool using the DATABASE_URL from the environment 
// A pool maintains multiple connections for better performance


const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

console.log(process.env.DATABASE_URL)

export const db = drizzle(pool, {schema});
