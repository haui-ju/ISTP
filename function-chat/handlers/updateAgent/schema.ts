import { z } from 'zod'
import { modelEnum, functionsEnum, agentStatusEnum } from '@/db'

export const updateAgentSchema = z.object({
	id: z.string().uuid('El ID del agente no es válido'),

	name: z.string().optional(),
	description: z.string().optional(),
	systemInstructions: z.string().optional(),
	userInstructions: z.string().optional(),

	model: z.enum(modelEnum.enumValues).default('light').optional(),
	functions: z.enum(functionsEnum.enumValues).default('research').optional(),

	status: z.enum(agentStatusEnum.enumValues).default('active').optional()
})
