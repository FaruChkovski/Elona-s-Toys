import { defineConfig } from 'prisma/config';

export default defineConfig({
  orm: {
    adapter: {
      type: 'postgresql',
      connectionString: process.env.DATABASE_URL,
    },
  },
});
