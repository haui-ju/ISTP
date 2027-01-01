# Function Chat - Backend CRUD para Sistema de Chat

Backend completo para un sistema de chat en tiempo real construido con Hono, Drizzle ORM y PostgreSQL, desplegado en Cloudflare Workers.

## 🚀 Características

- ✅ **CRUD completo** para usuarios, salas y mensajes
- ✅ **Base de datos PostgreSQL** con Drizzle ORM
- ✅ **Validación de datos** con Zod
- ✅ **Paginación** en todas las consultas
- ✅ **Búsqueda de mensajes** en tiempo real
- ✅ **Sistema de reacciones** a mensajes
- ✅ **Gestión de miembros** de salas
- ✅ **Diferentes tipos de salas** (pública, privada, directa)
- ✅ **Headers CORS** configurados
- ✅ **Manejo de errores** robusto
- ✅ **Datos semilla** incluidos

## 📊 Esquema de Base de Datos

### Tablas Principales

1. **chat_users** - Usuarios del sistema
2. **chat_rooms** - Salas de chat
3. **room_members** - Relación usuarios-salas
4. **chat_messages** - Mensajes
5. **message_reactions** - Reacciones a mensajes

### Relaciones

- Un usuario puede crear múltiples salas
- Un usuario puede ser miembro de múltiples salas
- Una sala puede tener múltiples miembros
- Una sala puede tener múltiples mensajes
- Un mensaje puede tener múltiples reacciones

## 🛠 API Endpoints

### Usuarios

```http
POST   /users                    # Crear usuario
GET    /users                    # Listar usuarios (paginado)
GET    /users/:id                # Obtener usuario por ID
PUT    /users/:id                # Actualizar usuario
DELETE /users/:id                # Eliminar usuario
```

### Salas

```http
POST   /rooms                    # Crear sala
GET    /rooms/public             # Listar salas públicas
GET    /users/:userId/rooms      # Salas del usuario
GET    /rooms/:id                # Obtener sala por ID
POST   /rooms/:id/join           # Unirse a sala
DELETE /rooms/:id/leave/:userId  # Salir de sala
GET    /rooms/:id/members        # Miembros de sala
```

### Mensajes

```http
POST   /rooms/:roomId/messages           # Enviar mensaje
GET    /rooms/:roomId/messages           # Obtener mensajes (paginado)
GET    /rooms/:roomId/messages/search    # Buscar mensajes
PUT    /messages/:id                     # Editar mensaje
DELETE /messages/:id                     # Eliminar mensaje
```

### Reacciones

```http
POST   /messages/:messageId/reactions    # Agregar reacción
DELETE /messages/:messageId/reactions/:emoji  # Quitar reacción
GET    /messages/:messageId/reactions    # Obtener reacciones
```

### Utilidades

```http
GET    /health                   # Health check
```

## 📝 Ejemplos de Uso

### Crear Usuario

```bash
curl -X POST http://localhost:8787/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "displayName": "John Doe",
    "avatar": "https://example.com/avatar.jpg"
  }'
```

### Crear Sala

```bash
curl -X POST http://localhost:8787/rooms \
  -H "Content-Type: application/json" \
  -H "X-User-ID: user-uuid-here" \
  -d '{
    "name": "Mi Sala",
    "description": "Una sala de prueba",
    "type": "public",
    "maxMembers": 50
  }'
```

### Enviar Mensaje

```bash
curl -X POST http://localhost:8787/rooms/room-uuid/messages \
  -H "Content-Type: application/json" \
  -H "X-User-ID: user-uuid-here" \
  -d '{
    "content": "¡Hola mundo!",
    "type": "text"
  }'
```

### Agregar Reacción

```bash
curl -X POST http://localhost:8787/messages/message-uuid/reactions \
  -H "Content-Type: application/json" \
  -H "X-User-ID: user-uuid-here" \
  -d '{
    "emoji": "👍"
  }'
```

## 🗄️ Configuración de Base de Datos

### 1. Instalar dependencias

```bash
cd function-chat
pnpm install
```

### 2. Configurar base de datos local

```bash
# Crear base de datos PostgreSQL
createdb saas

# O usando Docker
docker run --name postgres-chat \
  -e POSTGRES_DB=saas \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  -d postgres:15
```

### 3. Generar y ejecutar migraciones

```bash
# Generar migraciones
pnpm run db:generate

# Ejecutar migraciones
pnpm run db:migrate
```

### 4. Poblar con datos semilla

```bash
# Ejecutar script de seed
npx tsx src/scripts/seed.ts
```

## 🚀 Desarrollo

### Desarrollo local

```bash
# Modo local (sin conexión a Cloudflare)
pnpm run worker:dev:local

# Modo remoto (con conexión a Cloudflare)
pnpm run worker:dev:remote
```

### Despliegue

```bash
# Desplegar a Cloudflare Workers
pnpm run worker:deploy
```

### Monitoreo

```bash
# Ver logs en tiempo real
pnpm run worker:tail
```

## 📋 Variables de Entorno

El worker utiliza las siguientes variables configuradas en `wrangler.toml`:

- `GATEWAY_SECRET` - Secreto para autenticación con el gateway
- `HYPERDRIVE` - Conexión a base de datos PostgreSQL

## 🔧 Estructura del Proyecto

```
function-chat/
├── src/
│   ├── config/           # Configuración y bindings
│   ├── db/              # Esquemas y cliente de DB
│   │   └── schema/      # Esquemas Drizzle
│   ├── modules/         # Módulos de la aplicación
│   │   └── chat/        # Rutas del chat
│   ├── services/        # Lógica de negocio
│   ├── types/           # Tipos TypeScript y validaciones Zod
│   ├── scripts/         # Scripts utilitarios
│   ├── app.ts           # Configuración principal de Hono
│   └── index.ts         # Punto de entrada
├── drizzle/             # Migraciones generadas
├── wrangler.toml        # Configuración de Cloudflare
└── package.json
```

## 🔐 Autenticación

El sistema utiliza el header `X-User-ID` para identificar al usuario que realiza las operaciones. En un entorno de producción, esto debería ser reemplazado por un sistema de autenticación JWT o similar.

## 📊 Respuestas de la API

Todas las respuestas siguen el formato estándar:

```typescript
{
  "success": boolean,
  "data": any,           // Solo en respuestas exitosas
  "message": string,
  "error": string,       // Solo en errores
  "pagination": {        // Solo en respuestas paginadas
    "page": number,
    "limit": number,
    "total": number,
    "totalPages": number
  }
}
```

## 🧪 Testing

Para probar los endpoints, puedes usar los datos semilla incluidos:

- **Usuarios**: admin, juan_dev, maria_design, carlos_pm, ana_qa
- **Salas**: General, Desarrollo, Diseño, Proyectos
- **Mensajes**: Conversación de ejemplo en la sala General

## 🔄 Integración con API Gateway

Para integrar con el API Gateway de Lexia, agregar en `lexia-apigateway-saas/wrangler.toml`:

```toml
[[services]]
binding = "WORKER_CHAT"
service = "function-chat"
```

Y en las rutas del gateway:

```typescript
app.use("/chat/*", authMiddleware, auditMiddleware)
app.all("/chat/*", async (c) => {
  return proxyToWorker(c.env.WORKER_CHAT, c)
})
```

## 📈 Próximas Funcionalidades

- [ ] WebSocket para mensajes en tiempo real
- [ ] Notificaciones push
- [ ] Archivos adjuntos
- [ ] Mensajes de voz
- [ ] Hilos de conversación
- [ ] Moderación automática
- [ ] Integración con servicios de IA

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

MIT License - ver el archivo [LICENSE](LICENSE) para más detalles.
