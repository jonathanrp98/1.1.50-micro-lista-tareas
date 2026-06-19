# 📋 Lista de Tareas - Next.js + MongoDB

Aplicación full-stack de gestión de tareas construida con **Next.js 16**, **MongoDB** y **Docker**.

## ✨ Características

- ✅ **CRUD Completo**: Crear, leer, actualizar y eliminar tareas
- 🎯 **Prioridades**: Asigna prioridad (baja, media, alta) a cada tarea
- 📅 **Fechas de vencimiento**: Establece fechas límite para tus tareas
- ✔️ **Marcar completadas**: Indica el progreso de tus tareas
- 🔍 **Filtrar por prioridad**: Visualiza tareas según su importancia
- 📊 **Estadísticas en tiempo real**: Cuenta de tareas completadas, pendientes y totales
- 🎨 **Interfaz moderna**: UI responsiva con Tailwind CSS
- 🗄️ **MongoDB**: Base de datos NoSQL persistente
- 🐳 **Docker**: Ambiente completamente containerizado

## 🏗️ Arquitectura

```
Lista-Tareas/
├── app/
│   ├── api/
│   │   └── tareas/
│   │       ├── route.ts          # GET, POST
│   │       └── [id]/route.ts     # GET, PUT, DELETE
│   ├── components/
│   │   ├── TareaCard.tsx         # Componente de tarjeta
│   │   └── TareaForm.tsx         # Formulario CRUD
│   ├── hooks/
│   │   └── useTareas.ts          # Hook personalizado
│   ├── page.tsx                  # Página principal
│   ├── layout.tsx                # Layout raíz
│   └── globals.css               # Estilos globales
├── lib/
│   └── db/
│       └── mongodb.ts            # Conexión a MongoDB
├── types/
│   └── tarea.ts                  # Tipos TypeScript
├── docker-compose.yml            # Orquestación de servicios
├── Dockerfile                    # Imagen de la app (usado también por el CI/CD)
├── .env                          # Variables de entorno (desarrollo)
├── .env.example                  # Template de variables
└── next.config.ts                # Configuración de Next.js
```

## 🚀 Inicio Rápido

### Opción 1: Con Docker (Recomendado)

```bash
# 1. Levanta todos los servicios
./start.sh

# 2. Accede a la aplicación
# http://localhost:3000
```

### Opción 2: Desarrollo Local

```bash
# 1. Levanta solo MongoDB
./start-db.sh

# 2. En otra terminal, instala dependencias
cd lista-tareas
npm install

# 3. Ejecuta la app en desarrollo
npm run dev

# 4. Accede a http://localhost:3000
```

## 🔌 WebMCP Server

Se incluye un servidor **WebMCP** separado que expone las operaciones de tareas como herramientas MCP, permitiendo integración con Claude y otros clientes MCP.

### Características

- 📡 **Protocolo MCP**: Acceso a herramientas de tareas via Model Context Protocol
- 🐳 **Docker Nativo**: Corre en un contenedor separado junto con la app
- 🔗 **Misma BD**: Comparte la misma instancia de MongoDB
- 🛠️ **Herramientas**: 7 operaciones (listar, crear, obtener, actualizar, eliminar, marcar completada, contar)

### Quickstart

El servidor se levanta automáticamente con Docker:

```bash
./start.sh  # Levanta app + webmcp + mongodb
```

El servidor estará disponible en el puerto `3001` (configurable via `WEBMCP_PORT`).

### Integración con Claude Code

Para usar webmcp con Claude Code localmente, configura `~/.claude/mcp.json`:

```json
{
  "mcpServers": {
    "lista-tareas-webmcp": {
      "command": "node",
      "args": ["dist/index.js"],
      "cwd": "/ruta/a/webmcp-server",
      "env": {
        "MONGO_HOST": "localhost",
        "MONGO_PORT": "27017",
        "MONGO_USER": "lista_tareas",
        "MONGO_PASSWORD": "1234",
        "MONGO_DB": "lista_tareas"
      }
    }
  }
}
```

Ver [`webmcp-server/README.md`](./webmcp-server/README.md) para detalles completos sobre las herramientas disponibles.

## 📝 API Endpoints

### GET /api/tareas
Obtiene todas las tareas ordenadas por prioridad y fecha de creación.

```bash
curl http://localhost:3000/api/tareas
```

### POST /api/tareas
Crea una nueva tarea.

```bash
curl -X POST http://localhost:3000/api/tareas \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Mi tarea",
    "descripcion": "Detalles de la tarea",
    "prioridad": "alta",
    "fechaVencimiento": "2025-12-31"
  }'
```

### GET /api/tareas/:id
Obtiene una tarea específica.

```bash
curl http://localhost:3000/api/tareas/[ID]
```

### PUT /api/tareas/:id
Actualiza una tarea existente.

```bash
curl -X PUT http://localhost:3000/api/tareas/[ID] \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Actualizado",
    "completada": true
  }'
```

### DELETE /api/tareas/:id
Elimina una tarea.

```bash
curl -X DELETE http://localhost:3000/api/tareas/[ID]
```

## 🗄️ Esquema de Base de Datos

### Colección: tareas

```javascript
{
  _id: ObjectId,
  titulo: String,              // Requerido
  descripcion: String,         // Opcional
  completada: Boolean,         // Default: false
  prioridad: "baja|media|alta", // Default: "media"
  fechaVencimiento: Date,      // Opcional
  createdAt: Date,
  updatedAt: Date
}
```

## 🛠️ Variables de Entorno

Copia `.env.example` a `.env` y ajusta los valores:

```env
# Node Environment
NODE_ENV=production

# Application
APP_PORT=3000

# MongoDB
MONGO_INITDB_ROOT_USERNAME=root
MONGO_INITDB_ROOT_PASSWORD=dev_password
MONGO_INITDB_DATABASE=lista_tareas
MONGODB_PORT=27017
```

## 📦 Dependencias

- **Next.js 16.2.7**: Framework React
- **React 19.2.4**: Librería UI
- **MongoDB Driver 7.2.0**: Cliente de MongoDB
- **Tailwind CSS 4**: Framework CSS
- **TypeScript 5**: Lenguaje tipado

## 🐳 Comandos Docker

```bash
# Ver logs
docker-compose logs -f

# Acceder a MongoDB
docker exec -it lista-tareas-mongodb mongosh -u root -p dev_password

# Detener servicios
docker-compose down

# Eliminar volúmenes (borrar datos)
docker-compose down -v

# Reconstruir imágenes
docker-compose build --no-cache
```

## 📊 Estructura de Datos

### Hook useTareas()

```typescript
const {
  tareas,           // TareaResponse[]
  loading,          // boolean
  error,            // string | null
  createTarea,      // (input: CreateTareaInput) => Promise<TareaResponse>
  updateTarea,      // (id: string, input: UpdateTareaInput) => Promise<TareaResponse>
  deleteTarea,      // (id: string) => Promise<void>
  refetch,          // () => Promise<void>
} = useTareas();
```

## 🔐 Consideraciones de Seguridad

- ✅ Validación de entrada en APIs
- ✅ Tipos TypeScript para prevenir errores
- ✅ Usuario no-root en Docker
- ✅ Variables de entorno para credenciales
- ⚠️ Cambiar contraseña de MongoDB en producción

## 📱 Responsive Design

La aplicación es completamente responsive y funciona en:
- 📱 Móviles (< 640px)
- 📱 Tablets (640px - 1024px)
- 💻 Escritorio (> 1024px)

## 🐛 Troubleshooting

### Error: "Connection refused"
Espera 10-15 segundos después de `docker-compose up` para que MongoDB esté listo.

### Error: "Port already in use"
Cambia los puertos en `.env`:
```env
APP_PORT=3001
MONGODB_PORT=27018
```

### Limpiar todo y empezar de cero
```bash
docker-compose down -v
rm -rf lista-tareas/node_modules
docker-compose up --build
```

## 📚 Recursos

- [Next.js Docs](https://nextjs.org/docs)
- [MongoDB Docs](https://docs.mongodb.com)
- [Tailwind CSS](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)

## 📄 Licencia

MIT
