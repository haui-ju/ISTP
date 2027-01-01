// src/middleware/loggingMiddleware.ts
import { createMiddleware } from "hono/factory";
import { getEnvironmentConfig, shouldLog } from "../config/environment";
import { Env } from "../config/bindings";

export const loggingMiddleware = createMiddleware<{ Bindings: Env }>(
  async (c, next) => {
    const config = getEnvironmentConfig(c.env);

    if (config.enableRequestLogging) {
      const start = Date.now();

      console.log(`[${config.environment}] ${c.req.method} ${c.req.url}`);

      await next();

      const ms = Date.now() - start;
      console.log(
        `[${config.environment}] ${c.req.method} ${c.req.url} - ${ms}ms`
      );
    } else {
      await next();
    }
  }
);
