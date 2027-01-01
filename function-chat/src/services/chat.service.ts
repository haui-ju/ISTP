import { eq, desc, asc, and, count, sql, ilike } from "drizzle-orm"
import { NodePgDatabase } from "drizzle-orm/node-postgres"
import * as schema from "../db/schema/chat.schema"
import {
  CreateUser,
  UpdateUser,
  CreateRoom,
  UpdateRoom,
  CreateMessage,
  UpdateMessage,
  AddReaction,
  ChatUser,
  ChatRoom,
  ChatMessage,
  RoomMember,
  MessageReaction,
} from "../types/chat.types"

export class ChatService {
  constructor(private db: NodePgDatabase<typeof schema>) {}

  // ==================== USUARIOS ====================

  async createUser(userData: CreateUser): Promise<ChatUser> {
    const [user] = await this.db
      .insert(schema.chatUsers)
      .values({
        ...userData,
        updatedAt: new Date(),
      })
      .returning()

    return user as ChatUser
  }

  async getUserById(id: string): Promise<ChatUser | null> {
    const [user] = await this.db.select().from(schema.chatUsers).where(eq(schema.chatUsers.id, id))

    return (user as ChatUser) || null
  }

  async getUserByUsername(username: string): Promise<ChatUser | null> {
    const [user] = await this.db.select().from(schema.chatUsers).where(eq(schema.chatUsers.username, username))

    return (user as ChatUser) || null
  }

  async getAllUsers(page = 1, limit = 20): Promise<{ users: ChatUser[]; total: number }> {
    const offset = (page - 1) * limit

    const [users, totalResult] = await Promise.all([
      this.db.select().from(schema.chatUsers).orderBy(asc(schema.chatUsers.displayName)).limit(limit).offset(offset),
      this.db.select({ count: count() }).from(schema.chatUsers),
    ])

    return {
      users: users as ChatUser[],
      total: totalResult[0].count,
    }
  }

  async updateUser(id: string, userData: UpdateUser): Promise<ChatUser | null> {
    const [user] = await this.db
      .update(schema.chatUsers)
      .set({
        ...userData,
        updatedAt: new Date(),
      })
      .where(eq(schema.chatUsers.id, id))
      .returning()

    return (user as ChatUser) || null
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await this.db.delete(schema.chatUsers).where(eq(schema.chatUsers.id, id))

    return result.rowCount > 0
  }

  // ==================== SALAS ====================

  async createRoom(roomData: CreateRoom & { createdBy: string }): Promise<ChatRoom> {
    const [room] = await this.db
      .insert(schema.chatRooms)
      .values({
        ...roomData,
        updatedAt: new Date(),
      })
      .returning()

    // Agregar al creador como admin de la sala
    await this.db.insert(schema.roomMembers).values({
      roomId: room.id,
      userId: roomData.createdBy,
      role: "admin",
    })

    return room as ChatRoom
  }

  async getRoomById(id: string): Promise<ChatRoom | null> {
    const [room] = await this.db
      .select({
        ...schema.chatRooms,
        memberCount: count(schema.roomMembers.id),
      })
      .from(schema.chatRooms)
      .leftJoin(schema.roomMembers, eq(schema.chatRooms.id, schema.roomMembers.roomId))
      .where(eq(schema.chatRooms.id, id))
      .groupBy(schema.chatRooms.id)

    return (room as ChatRoom) || null
  }

  async getUserRooms(userId: string, page = 1, limit = 20): Promise<{ rooms: ChatRoom[]; total: number }> {
    const offset = (page - 1) * limit

    const [rooms, totalResult] = await Promise.all([
      this.db
        .select({
          ...schema.chatRooms,
          memberCount: count(schema.roomMembers.id),
        })
        .from(schema.chatRooms)
        .innerJoin(schema.roomMembers, eq(schema.chatRooms.id, schema.roomMembers.roomId))
        .where(eq(schema.roomMembers.userId, userId))
        .groupBy(schema.chatRooms.id)
        .orderBy(desc(schema.chatRooms.updatedAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(schema.chatRooms)
        .innerJoin(schema.roomMembers, eq(schema.chatRooms.id, schema.roomMembers.roomId))
        .where(eq(schema.roomMembers.userId, userId)),
    ])

    return {
      rooms: rooms as ChatRoom[],
      total: totalResult[0].count,
    }
  }

  async getPublicRooms(page = 1, limit = 20): Promise<{ rooms: ChatRoom[]; total: number }> {
    const offset = (page - 1) * limit

    const [rooms, totalResult] = await Promise.all([
      this.db
        .select({
          ...schema.chatRooms,
          memberCount: count(schema.roomMembers.id),
        })
        .from(schema.chatRooms)
        .leftJoin(schema.roomMembers, eq(schema.chatRooms.id, schema.roomMembers.roomId))
        .where(and(eq(schema.chatRooms.type, "public"), eq(schema.chatRooms.isActive, true)))
        .groupBy(schema.chatRooms.id)
        .orderBy(desc(schema.chatRooms.updatedAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(schema.chatRooms)
        .where(and(eq(schema.chatRooms.type, "public"), eq(schema.chatRooms.isActive, true))),
    ])

    return {
      rooms: rooms as ChatRoom[],
      total: totalResult[0].count,
    }
  }

  async updateRoom(id: string, roomData: UpdateRoom): Promise<ChatRoom | null> {
    const [room] = await this.db
      .update(schema.chatRooms)
      .set({
        ...roomData,
        updatedAt: new Date(),
      })
      .where(eq(schema.chatRooms.id, id))
      .returning()

    return (room as ChatRoom) || null
  }

  async deleteRoom(id: string): Promise<boolean> {
    const result = await this.db.delete(schema.chatRooms).where(eq(schema.chatRooms.id, id))

    return result.rowCount > 0
  }

  // ==================== MIEMBROS DE SALA ====================

  async joinRoom(roomId: string, userId: string): Promise<RoomMember> {
    const [member] = await this.db
      .insert(schema.roomMembers)
      .values({
        roomId,
        userId,
        role: "member",
      })
      .returning()

    return member as RoomMember
  }

  async leaveRoom(roomId: string, userId: string): Promise<boolean> {
    const result = await this.db
      .delete(schema.roomMembers)
      .where(and(eq(schema.roomMembers.roomId, roomId), eq(schema.roomMembers.userId, userId)))

    return result.rowCount > 0
  }

  async getRoomMembers(roomId: string): Promise<RoomMember[]> {
    const members = await this.db
      .select({
        ...schema.roomMembers,
        user: schema.chatUsers,
      })
      .from(schema.roomMembers)
      .innerJoin(schema.chatUsers, eq(schema.roomMembers.userId, schema.chatUsers.id))
      .where(eq(schema.roomMembers.roomId, roomId))
      .orderBy(asc(schema.chatUsers.displayName))

    return members as RoomMember[]
  }

  async isUserInRoom(roomId: string, userId: string): Promise<boolean> {
    const [member] = await this.db
      .select()
      .from(schema.roomMembers)
      .where(and(eq(schema.roomMembers.roomId, roomId), eq(schema.roomMembers.userId, userId)))

    return !!member
  }

  // ==================== MENSAJES ====================

  async createMessage(messageData: CreateMessage & { roomId: string; senderId: string }): Promise<ChatMessage> {
    const [message] = await this.db
      .insert(schema.chatMessages)
      .values({
        ...messageData,
        updatedAt: new Date(),
      })
      .returning()

    // Actualizar timestamp de la sala
    await this.db
      .update(schema.chatRooms)
      .set({ updatedAt: new Date() })
      .where(eq(schema.chatRooms.id, messageData.roomId))

    return message as ChatMessage
  }

  async getRoomMessages(roomId: string, page = 1, limit = 50): Promise<{ messages: ChatMessage[]; total: number }> {
    const offset = (page - 1) * limit

    const [messages, totalResult] = await Promise.all([
      this.db
        .select({
          ...schema.chatMessages,
          sender: schema.chatUsers,
        })
        .from(schema.chatMessages)
        .innerJoin(schema.chatUsers, eq(schema.chatMessages.senderId, schema.chatUsers.id))
        .where(and(eq(schema.chatMessages.roomId, roomId), eq(schema.chatMessages.isDeleted, false)))
        .orderBy(desc(schema.chatMessages.createdAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(schema.chatMessages)
        .where(and(eq(schema.chatMessages.roomId, roomId), eq(schema.chatMessages.isDeleted, false))),
    ])

    return {
      messages: messages.reverse() as ChatMessage[], // Invertir para mostrar más recientes al final
      total: totalResult[0].count,
    }
  }

  async getMessageById(id: string): Promise<ChatMessage | null> {
    const [message] = await this.db
      .select({
        ...schema.chatMessages,
        sender: schema.chatUsers,
      })
      .from(schema.chatMessages)
      .innerJoin(schema.chatUsers, eq(schema.chatMessages.senderId, schema.chatUsers.id))
      .where(eq(schema.chatMessages.id, id))

    return (message as ChatMessage) || null
  }

  async updateMessage(id: string, messageData: UpdateMessage): Promise<ChatMessage | null> {
    const [message] = await this.db
      .update(schema.chatMessages)
      .set({
        ...messageData,
        isEdited: true,
        updatedAt: new Date(),
      })
      .where(eq(schema.chatMessages.id, id))
      .returning()

    return (message as ChatMessage) || null
  }

  async deleteMessage(id: string): Promise<boolean> {
    const result = await this.db
      .update(schema.chatMessages)
      .set({
        isDeleted: true,
        content: "[Mensaje eliminado]",
        updatedAt: new Date(),
      })
      .where(eq(schema.chatMessages.id, id))

    return result.rowCount > 0
  }

  // ==================== REACCIONES ====================

  async addReaction(messageId: string, userId: string, emoji: string): Promise<MessageReaction> {
    // Verificar si ya existe la reacción
    const [existing] = await this.db
      .select()
      .from(schema.messageReactions)
      .where(
        and(
          eq(schema.messageReactions.messageId, messageId),
          eq(schema.messageReactions.userId, userId),
          eq(schema.messageReactions.emoji, emoji)
        )
      )

    if (existing) {
      throw new Error("Ya has reaccionado con este emoji")
    }

    const [reaction] = await this.db
      .insert(schema.messageReactions)
      .values({
        messageId,
        userId,
        emoji,
      })
      .returning()

    return reaction as MessageReaction
  }

  async removeReaction(messageId: string, userId: string, emoji: string): Promise<boolean> {
    const result = await this.db
      .delete(schema.messageReactions)
      .where(
        and(
          eq(schema.messageReactions.messageId, messageId),
          eq(schema.messageReactions.userId, userId),
          eq(schema.messageReactions.emoji, emoji)
        )
      )

    return result.rowCount > 0
  }

  async getMessageReactions(messageId: string): Promise<MessageReaction[]> {
    const reactions = await this.db
      .select({
        ...schema.messageReactions,
        user: schema.chatUsers,
      })
      .from(schema.messageReactions)
      .innerJoin(schema.chatUsers, eq(schema.messageReactions.userId, schema.chatUsers.id))
      .where(eq(schema.messageReactions.messageId, messageId))
      .orderBy(asc(schema.messageReactions.createdAt))

    return reactions as MessageReaction[]
  }

  // ==================== BÚSQUEDA ====================

  async searchMessages(
    roomId: string,
    query: string,
    page = 1,
    limit = 20
  ): Promise<{ messages: ChatMessage[]; total: number }> {
    const offset = (page - 1) * limit

    const [messages, totalResult] = await Promise.all([
      this.db
        .select({
          ...schema.chatMessages,
          sender: schema.chatUsers,
        })
        .from(schema.chatMessages)
        .innerJoin(schema.chatUsers, eq(schema.chatMessages.senderId, schema.chatUsers.id))
        .where(
          and(
            eq(schema.chatMessages.roomId, roomId),
            eq(schema.chatMessages.isDeleted, false),
            ilike(schema.chatMessages.content, `%${query}%`)
          )
        )
        .orderBy(desc(schema.chatMessages.createdAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(schema.chatMessages)
        .where(
          and(
            eq(schema.chatMessages.roomId, roomId),
            eq(schema.chatMessages.isDeleted, false),
            ilike(schema.chatMessages.content, `%${query}%`)
          )
        ),
    ])

    return {
      messages: messages as ChatMessage[],
      total: totalResult[0].count,
    }
  }
}
