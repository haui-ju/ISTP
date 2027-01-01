// src/middleware/errorHandler.ts
import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { Env } from "../config/bindings";

export const errorHandler = createMiddleware<{ Bindings: Env }>(
  async (c, next) => {
    try {
      await next();
    } catch (error: unknown) {
      if (error instanceof HTTPException) {
        // Manejo de errores HTTP de Hono
        return error.getResponse();
      }

      // Errores generales
      const errorMessage =
        error instanceof Error ? error.message : "Internal Server Error";

      console.error("Unhandled error:", error);

      return c.json(
        {
          error: "Internal Server Error",
          message: errorMessage,
          timestamp: new Date().toISOString(),
        },
        500
      );
    }
  }
);
