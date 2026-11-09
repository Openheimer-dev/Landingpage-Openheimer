import { defineConfig } from 'drizzle-kit';
export default defineConfig({ dialect: 'postgresql', schema: ['./lib/db/schema.ts','./lib/db/automation-schema.ts'], out: './drizzle', dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? '' } });
