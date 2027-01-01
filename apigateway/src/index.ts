import { Hono } from "hono"
import { apiRoutes as v1 } from "./routes/v1/api"
import { errorHandler } from "./middleware/errorHandler"
import { loggingMiddleware } from "./middleware/logging"
import { Env } from "./config/bindings"
import { cors } from "hono/cors"

const app = new Hono<{ Bindings: Env }>()

app.use("*", loggingMiddleware)

app.use("*", errorHandler)

app.use("*", async (c, next) => {
  console.log("Request Origin:", c.req.header("Origin"))
  await next()
  console.log("Response Access-Control-Allow-Origin:", c.res.headers.get("Access-Control-Allow-Origin"))
})

app.use(
  "*",
  cors({
    origin: ["*"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Gateway-Auth", "Access-Control-Allow-Credentials"],
    credentials: true,
  })
)

app.route("/v1", v1)

export default app
