import { Context } from "hono"
import { Env } from "../config/bindings"

export const proxyToWorker = async (worker: Fetcher, c: Context<{ Bindings: Env }>) => {
  try {
    let body: BodyInit | null = null
    if (c.req.raw.body) {
      // funciona para cualquier tipo de body
      body = await c.req.raw.clone().arrayBuffer()
    }

    const url = new URL(c.req.raw.url)

    if (url.pathname.startsWith("/v1")) {
      url.pathname = url.pathname.replace(/^\/v1/, "")
    }

    const newReq = new Request(url.toString(), {
      method: c.req.raw.method,
      headers: {
        ...Object.fromEntries(c.req.raw.headers),
        "X-Gateway-Auth": c.env.GATEWAY_SECRET,
      },
      body,
    })

    return await worker.fetch(newReq)
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error"
    return new Response(JSON.stringify({ error: "Service unavailable", details: errorMessage }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    })
  }
}
