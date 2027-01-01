import { z } from "zod"
import { paginationQuerySchema } from "../../schemas/paginationQuery.schema"

const getAllChats = paginationQuerySchema.extend({})

export default getAllChats
