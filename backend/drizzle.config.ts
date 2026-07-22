import {defineConfig} from 'drizzle-kit';

import 'dotenv/config';

export default defineConfig({
    // * Path to the typescript file that define the database schema (table, relationships)
    schema: './src/db/schema.ts',

    // Output directory where generated SQL migration files will be placed 
    out: './drizzle',
    // * Specifies the database type - postgresql in this case
    dialect: 'postgresql',

    dbCredentials: {
        // The database connection URL loaded from the .env file (the '!' asserts it's non-null)
        url: process.env.DATABASE_URL!,
    },
    verbose: true,
    strict: true,
});