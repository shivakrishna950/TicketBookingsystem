// Load test configuration before any application module reads process.env.
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test', override: true, quiet: true });
