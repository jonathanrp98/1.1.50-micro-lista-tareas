# Lista Tareas WebMCP Server

Servidor MCP (Model Context Protocol) que expone APIs de gestión de tareas para integración con Claude y otros clientes MCP.

## Características

- **Listar tareas** - Lista todas las tareas con filtros opcionales por completación y prioridad
- **Crear tarea** - Crea una nueva tarea con título, descripción, prioridad y fecha de vencimiento
- **Obtener tarea** - Recupera una tarea específica por ID
- **Actualizar tarea** - Actualiza campos de una tarea existente
- **Eliminar tarea** - Elimina una tarea por ID
- **Marcar completada** - Marca una tarea como completada o incompleta
- **Contar tareas** - Cuenta el total de tareas con filtros opcionales

## Requisitos

- Node.js 20+
- MongoDB 8+ (compartida con la app principal)

## Instalación local

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Producción

```bash
npm start
```

## Variables de entorno

- `MONGO_HOST` - Host de MongoDB (default: `mongodb`)
- `MONGO_PORT` - Puerto de MongoDB (default: `27017`)
- `MONGO_USER` - Usuario de MongoDB (default: `lista_tareas`)
- `MONGO_PASSWORD` - Contraseña de MongoDB (default: `1234`)
- `MONGO_DB` - Nombre de la base de datos (default: `lista_tareas`)
- `MONGODB_URI` - URI de conexión completa (opcional, sobrescribe las variables anteriores)

## Docker

El servidor incluye un `Dockerfile` optimizado para producción. Se construye y despliega automáticamente junto con la app principal via `docker-compose.yml`.

### Construir imagen

```bash
docker build -t lista-tareas-webmcp .
```

### Ejecutar contenedor

```bash
docker run -e MONGO_HOST=localhost -p 3001:3001 lista-tareas-webmcp
```

## Arquitectura

El servidor usa el SDK de MCP (`@modelcontextprotocol/sdk`) con transporte stdio para comunicarse con clientes que soporten el protocolo MCP.

## Herramientas disponibles

### listar_tareas

Lista todas las tareas, opcionalmente filtradas.

**Parámetros opcionales:**
- `completada` (boolean) - Filtrar por estado de completación
- `prioridad` (string) - Filtrar por nivel: `baja`, `media` o `alta`

### crear_tarea

Crea una nueva tarea.

**Parámetros requeridos:**
- `titulo` (string)

**Parámetros opcionales:**
- `descripcion` (string)
- `prioridad` (string) - Default: `media`
- `fechaVencimiento` (string) - Formato ISO (ej: `2026-06-30`)

### obtener_tarea

Obtiene una tarea por su ID.

**Parámetros:**
- `id` (string) - ID de MongoDB

### actualizar_tarea

Actualiza una tarea existente.

**Parámetros:**
- `id` (string) - ID de la tarea
- Campos opcionales a actualizar: `titulo`, `descripcion`, `completada`, `prioridad`, `fechaVencimiento`

### eliminar_tarea

Elimina una tarea.

**Parámetros:**
- `id` (string) - ID de la tarea

### marcar_completada

Marca una tarea como completada o incompleta.

**Parámetros:**
- `id` (string) - ID de la tarea
- `completada` (boolean) - `true` para completada, `false` para incompleta

### contar_tareas

Cuenta el total de tareas.

**Parámetros opcionales:**
- `completada` (boolean) - Contar solo tareas completadas o no completadas

## Integración con Claude

Para integrar este servidor con Claude Code, configura tu `~/.claude/mcp.json`:

```json
{
  "mcpServers": {
    "lista-tareas": {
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

## Notas

- El servidor corre en el puerto `3001` por defecto en Docker
- Requiere conexión a MongoDB con las credenciales configuradas
- Los tiempos de creación y actualización se registran automáticamente
- Las prioridades soportadas son: `baja`, `media`, `alta`
