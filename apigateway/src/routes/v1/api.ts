import { Hono } from "hono"
import { proxyToWorker } from "../../handlers/proxy"
import { Env } from "../../config/bindings"

const app = new Hono<{ Bindings: Env }>()

// Rutas privadas
// app.use("/audits/*", authMiddleware, auditMiddleware)
// app.all("/audits/*", async (c) => {
//   return proxyToWorker(c.env.WORKER_AUDITS, c)
// })

app.all("/python/*", async (c) => {
  return proxyToWorker(c.env.WORKER_PYTHON, c)
})

app.all("/chat/*", async (c) => {
  return proxyToWorker(c.env.WORKER_CHAT, c)
})

app.all("/java/*", async (c) => {
  return proxyToWorker(c.env.WORKER_JAVA, c)
})

app.get("/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() })
})

export { app as apiRoutes }
