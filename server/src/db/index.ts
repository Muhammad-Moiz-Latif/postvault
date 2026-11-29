import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

// One shared connection pool for the whole app. Previously each service
// created its own pool, tripling the number of connections held open.
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
});

pool.on('error', (error) => {
    console.error('Unexpected Postgres pool error:', error);
});

export const db = drizzle(pool);
