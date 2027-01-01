// src/utils/responseUtils.ts
import { HTTPException } from "hono/http-exception";

export const createErrorResponse = (
  status: number,
  message: string,
  details?: any
) => {
  return new Response(
    JSON.stringify({
      error: message,
      status,
      ...(details && { details }),
    }),
    {
      status,
      headers: { "Content-Type": "application/json" },
    }
  );
};

export const handleHttpError = (error: unknown) => {
  if (error instanceof HTTPException) {
    return error.getResponse();
  }

  const errorMessage = error instanceof Error ? error.message : "Unknown error";
  return createErrorResponse(500, "Internal server error", {
    details: errorMessage,
  });
};
