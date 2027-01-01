import { Hono } from "hono"
import { logger } from "hono/logger"
import { prettyJSON } from "hono/pretty-json"
import { cors } from "hono/cors"
import { Env } from "./config/bindings"
import router from "./modules/chat/routes"

const app = new Hono<{ Bindings: Env }>()

app.use("*", logger())
app.use("*", prettyJSON())

app.use(
  "*",
  cors({
    origin: ["*"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Gateway-Auth", "X-User-ID"],
    credentials: true,
  })
)

app.route("/chat", router)

export default app
