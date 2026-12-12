import { execSync } from 'child_process';
import dotenv from 'dotenv';

/** Applies all migrations to the test database once before the suite runs. */
export default function globalSetup() {
  dotenv.config({ path: '.env.test', override: true, quiet: true });
  execSync('npx prisma migrate deploy', { stdio: 'ignore', env: process.env });
}
