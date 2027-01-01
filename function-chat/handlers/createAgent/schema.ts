import { z } from 'zod'
import { modelEnum, functionsEnum } from '@/db'

export const createAgentSchema = z.object({
	workspaceId: z.string().min(1, 'workspaceId es requerido'),

	name: z.string().min(1, 'El nombre es requerido'),
	description: z.string().min(1, 'La descripción es requerida'),
	systemInstructions: z.string().min(1, 'Las instrucciones del sistema son requeridas'),
	userInstructions: z.string().nullable(),
	model: z.enum(modelEnum.enumValues).default('light'),
	functions: z.array(z.enum(functionsEnum.enumValues)).default(['research'])
})
