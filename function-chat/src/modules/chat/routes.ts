import { Hono } from "hono"
import controller from "./case.controller"

const router = new Hono()

router.get("/", controller.getAll)

export default router
