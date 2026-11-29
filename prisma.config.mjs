import { defineConfig } from 'prisma/config';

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
