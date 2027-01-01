import { z } from 'zod'

export const deleteAgentSchema = z.object({
	id: z.string().uuid('El ID del agente no es válido'),
	workspaceId: z.string().min(1, 'workspaceId es requerido')
})
