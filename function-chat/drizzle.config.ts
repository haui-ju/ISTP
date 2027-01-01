import { defineConfig } from "drizzle-kit"

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  // migraciones
  out: "./drizzle",
  dbCredentials: {
    host: "localhost",
    port: 5432,
    user: "postgres",
    password: "postgres",
    database: "chat-base",
    ssl: false,
  },
  migrations: {
    // nombre de la tabla de control
    table: "__drizzle_migrations_chat",
    schema: "drizzle",
  },
})
