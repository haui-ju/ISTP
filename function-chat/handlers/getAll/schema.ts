import { z } from 'zod'
import { paginationQuerySchema } from '../../schemas/paginationQuery.schema'

const getAllAgentsSchema = paginationQuerySchema.extend({
	workspaceId: z.string().min(8, { message: 'El id del espacio de trabajo es requerido' })
})

export default getAllAgentsSchema
