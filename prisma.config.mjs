import { defineConfig } from 'prisma/config';
import dotenv from 'dotenv';
import { existsSync } from 'node:fs';

// Prisma 7's config runs before .env is auto-loaded; mirror scripts/seed.mjs.
if (existsSync('.env.local')) dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

export default defineConfig({
  // Required by migration/introspection commands; the adapter below is used at runtime.
  datasource: {
    url: process.env.DATABASE_URL,
  },
  orm: {
    adapter: {
      type: 'postgresql',
      connectionString: process.env.DATABASE_URL,
    },
  },
});
