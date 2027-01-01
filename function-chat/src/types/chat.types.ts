import { z } from "zod"

// Esquemas de validación con Zod
export const createUserSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  displayName: z.string().min(1).max(100),
  avatar: z.string().url().optional(),
})

export const updateUserSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  avatar: z.string().url().optional(),
  status: z.enum(["online", "offline", "away", "busy"]).optional(),
})

export const createRoomSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  type: z.enum(["public", "private", "direct"]).default("public"),
  maxMembers: z.number().min(2).max(1000).default(100),
})

export const updateRoomSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  maxMembers: z.number().min(2).max(1000).optional(),
  isActive: z.boolean().optional(),
})

export const createMessageSchema = z.object({
  content: z.string().min(1).max(4000),
  type: z.enum(["text", "image", "file", "system"]).default("text"),
  replyToId: z.string().uuid().optional(),
  metadata: z.record(z.any()).optional(),
})

export const updateMessageSchema = z.object({
  content: z.string().min(1).max(4000),
})

export const addReactionSchema = z.object({
  emoji: z.string().min(1).max(10),
})

export const joinRoomSchema = z.object({
  userId: z.string().uuid(),
})

// Tipos TypeScript derivados
export type CreateUser = z.infer<typeof createUserSchema>
export type UpdateUser = z.infer<typeof updateUserSchema>
export type CreateRoom = z.infer<typeof createRoomSchema>
export type UpdateRoom = z.infer<typeof updateRoomSchema>
export type CreateMessage = z.infer<typeof createMessageSchema>
export type UpdateMessage = z.infer<typeof updateMessageSchema>
export type AddReaction = z.infer<typeof addReactionSchema>
export type JoinRoom = z.infer<typeof joinRoomSchema>

// Tipos de respuesta
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message: string
  error?: string
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Tipos de entidades completas
export interface ChatUser {
  id: string
  username: string
  email: string
  displayName: string
  avatar?: string
  status: "online" | "offline" | "away" | "busy"
  lastSeen: Date
  createdAt: Date
  updatedAt: Date
}

export interface ChatRoom {
  id: string
  name: string
  description?: string
  type: "public" | "private" | "direct"
  createdBy: string
  maxMembers: number
  isActive: boolean
  metadata?: Record<string, any>
  createdAt: Date
  updatedAt: Date
  memberCount?: number
  lastMessage?: ChatMessage
}

export interface ChatMessage {
  id: string
  roomId: string
  senderId: string
  content: string
  type: "text" | "image" | "file" | "system"
  replyToId?: string
  isEdited: boolean
  isDeleted: boolean
  metadata?: Record<string, any>
  createdAt: Date
  updatedAt: Date
  sender?: ChatUser
  replyTo?: ChatMessage
  reactions?: MessageReaction[]
}

export interface MessageReaction {
  id: string
  messageId: string
  userId: string
  emoji: string
  createdAt: Date
  user?: ChatUser
}

export interface RoomMember {
  id: string
  roomId: string
  userId: string
  role: "admin" | "moderator" | "member"
  joinedAt: Date
  lastReadAt: Date
  user?: ChatUser
}
