import express, {type Request, type Response} from 'express';

// import cors from 'cors';

import { db } from './db/index';

import 'dotenv/config';

import {sql} from 'drizzle-orm';

import {authRouter, productsRouter, usersRouter} from './routes/index';
import { globalErrorHandler } from './middleware/error.middleware';





const app = express();

const PORT = process.env.PORT||3000;


//  Register CORS middleware - allows cross-origin requests from any front during development
// For production, restrict "origin" to your frontend domain (s)
// app.use(cors());

// Register middleware: express.json() parses incoming JSON requests bodies
// This allows us to access request body data via 'req.body' in route handlers
app.use(express.json());



// ===================== ROOT ENDPOINT ======================
// GET / - simple health check endpoint to confirm the API server is running
app.get('/', (_req: Request, res: Response) => {
    // Respond with a JSON message indicating the API server is operational
    res.json({ message: 'gsma_inventory API server is running' });
});


// ===================== HEALTH CHECK ENDPOINTS ======================
//  GET /health - verifies that the server can successfully connect to the database
// Health check - verifies DB connectivity
app.get('/health', async (_req: Request, res: Response) => {
    try{
        // Execute a lightweight query (SELECT 1) to test the database connection
        await db.execute(sql`SELECT 1`);
        // If the query succeeds, the database is connected and healthy
        res.json({status: 'ok', database: 'connected'});
    } catch {
        // if thr query fails (e.g., Database is down), return a 503 service Unavailable status
        res.status(503).json({status: 'error', database: 'disconnected'});
    }
});

// MOUNT 



// ============ ROUTES =========
// Auth - register, login, refresh, me 
app.use('/api/auth', authRouter);

app.use('/api/users', usersRouter);
// Mount product-related routes under /api/products
// Example: Get /api/product -> getAllproducts, POST /api/ products -> createProduct
app.use ('/api/products', productsRouter);

app.use(globalErrorHandler);
app.listen(PORT, () => {
    console.log(`server is running on http://localhost:${PORT}`);
})

