import { Client } from "pg"
import { drizzle } from "drizzle-orm/node-postgres"
import * as schema from "../db/schema/chat.schema"
import { ChatService } from "../services/chat.service"

// Datos semilla
const seedUsers = [
  {
    username: "admin",
    email: "admin@lexia.dev",
    displayName: "Administrador",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
    status: "online" as const,
  },
  {
    username: "juan_dev",
    email: "juan@lexia.dev",
    displayName: "Juan Desarrollador",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=juan",
    status: "online" as const,
  },
  {
    username: "maria_design",
    email: "maria@lexia.dev",
    displayName: "María Diseñadora",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=maria",
    status: "away" as const,
  },
  {
    username: "carlos_pm",
    email: "carlos@lexia.dev",
    displayName: "Carlos Project Manager",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=carlos",
    status: "busy" as const,
  },
  {
    username: "ana_qa",
    email: "ana@lexia.dev",
    displayName: "Ana QA Tester",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ana",
    status: "offline" as const,
  },
]

const seedRooms = [
  {
    name: "General",
    description: "Sala general para conversaciones del equipo",
    type: "public" as const,
    maxMembers: 100,
  },
  {
    name: "Desarrollo",
    description: "Discusiones técnicas y desarrollo",
    type: "public" as const,
    maxMembers: 50,
  },
  {
    name: "Diseño",
    description: "Feedback de diseño y UX/UI",
    type: "public" as const,
    maxMembers: 30,
  },
  {
    name: "Proyectos",
    description: "Coordinación de proyectos y deadlines",
    type: "private" as const,
    maxMembers: 20,
  },
]

const seedMessages = [
  {
    content: "¡Bienvenidos al chat de Lexia! 🎉",
    type: "text" as const,
  },
  {
    content: "Hola equipo, ¿cómo van con el nuevo proyecto?",
    type: "text" as const,
  },
  {
    content: "Todo bien por aquí, trabajando en las nuevas funcionalidades",
    type: "text" as const,
  },
  {
    content: "Perfecto, necesitamos revisar los mockups para mañana",
    type: "text" as const,
  },
  {
    content: "Ya están listos, los subo en un momento",
    type: "text" as const,
  },
  {
    content: "¿Alguien puede revisar el PR #123?",
    type: "text" as const,
  },
  {
    content: "Yo me encargo, dame 10 minutos",
    type: "text" as const,
  },
  {
    content: "Excelente trabajo en la última release 👏",
    type: "text" as const,
  },
]

async function seedDatabase() {
  const client = new Client({
    connectionString: "postgresql://postgres:postgres@localhost:5432/saas",
    ssl: false,
  })

  try {
    await client.connect()
    console.log("🔌 Conectado a la base de datos")

    const db = drizzle(client, { schema })
    const service = new ChatService(db)

    console.log("👥 Creando usuarios...")
    const createdUsers = []
    for (const userData of seedUsers) {
      try {
        const user = await service.createUser(userData)
        createdUsers.push(user)
        console.log(`✅ Usuario creado: ${user.displayName}`)
      } catch (error) {
        console.log(`⚠️  Usuario ya existe: ${userData.displayName}`)
        // Si el usuario ya existe, lo buscamos
        const existingUser = await service.getUserByUsername(userData.username)
        if (existingUser) {
          createdUsers.push(existingUser)
        }
      }
    }

    console.log("🏠 Creando salas...")
    const createdRooms = []
    for (const roomData of seedRooms) {
      try {
        const room = await service.createRoom({
          ...roomData,
          createdBy: createdUsers[0].id, // Admin crea todas las salas
        })
        createdRooms.push(room)
        console.log(`✅ Sala creada: ${room.name}`)
      } catch (error) {
        console.log(`⚠️  Error creando sala ${roomData.name}:`, error)
      }
    }

    console.log("👥 Agregando usuarios a salas...")
    // Agregar todos los usuarios a la sala General
    if (createdRooms.length > 0) {
      const generalRoom = createdRooms[0]
      for (let i = 1; i < createdUsers.length; i++) {
        try {
          await service.joinRoom(generalRoom.id, createdUsers[i].id)
          console.log(`✅ ${createdUsers[i].displayName} se unió a ${generalRoom.name}`)
        } catch (error) {
          console.log(`⚠️  Error agregando usuario a sala:`, error)
        }
      }

      // Agregar algunos usuarios a otras salas
      if (createdRooms.length > 1) {
        // Sala de Desarrollo
        const devRoom = createdRooms[1]
        for (let i = 1; i <= 2; i++) {
          try {
            await service.joinRoom(devRoom.id, createdUsers[i].id)
            console.log(`✅ ${createdUsers[i].displayName} se unió a ${devRoom.name}`)
          } catch (error) {
            console.log(`⚠️  Error:`, error)
          }
        }
      }
    }

    console.log("💬 Creando mensajes...")
    if (createdRooms.length > 0 && createdUsers.length > 0) {
      const generalRoom = createdRooms[0]

      for (let i = 0; i < seedMessages.length; i++) {
        const messageData = seedMessages[i]
        const sender = createdUsers[i % createdUsers.length]

        try {
          const message = await service.createMessage({
            ...messageData,
            roomId: generalRoom.id,
            senderId: sender.id,
          })
          console.log(`✅ Mensaje creado por ${sender.displayName}`)

          // Agregar algunas reacciones aleatorias
          if (Math.random() > 0.5) {
            const emojis = ["👍", "❤️", "😄", "🎉", "👏"]
            const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)]
            const randomUser = createdUsers[Math.floor(Math.random() * createdUsers.length)]

            try {
              await service.addReaction(message.id, randomUser.id, randomEmoji)
              console.log(`✅ Reacción ${randomEmoji} agregada por ${randomUser.displayName}`)
            } catch (error) {
              // Ignorar errores de reacciones duplicadas
            }
          }
        } catch (error) {
          console.log(`⚠️  Error creando mensaje:`, error)
        }
      }
    }

    console.log("🎉 ¡Datos semilla creados exitosamente!")
    console.log(`👥 Usuarios creados: ${createdUsers.length}`)
    console.log(`🏠 Salas creadas: ${createdRooms.length}`)
    console.log(`💬 Mensajes creados: ${seedMessages.length}`)
  } catch (error) {
    console.error("❌ Error ejecutando seed:", error)
  } finally {
    await client.end()
    console.log("🔌 Conexión cerrada")
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  seedDatabase()
}

export { seedDatabase }
