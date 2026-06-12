# 🐳 Docker - Lista Tareas

Esta aplicación está configurada para ejecutarse completamente con Docker, incluyendo MongoDB. Los mismos servicios que se usan en desarrollo serán idénticos en producción.

## Requisitos

- Docker 20.10+
- Docker Compose 1.29+

## Configuración Rápida

### 1. Levantar los servicios

**Opción A: Usando el script (recomendado)**
```bash
./start.sh
```

**Opción B: Comando directo**
```bash
docker-compose up --build
```

### 2. Acceder a la aplicación

La aplicación estará disponible en:
- **URL**: http://localhost:3000

### 3. Detener los servicios

**Opción A: Usando el script**
```bash
./stop.sh
```

**Opción B: Comando directo**
```bash
docker-compose down
```

## Estructura de Servicios

### lista-tareas (Node.js + Next.js)
- **Puerto**: 3000
- **Dockerfile**: `Dockerfile` (raíz del repo, el mismo que construye el CI/CD)
- **Build**: Multi-stage optimizado para producción
- **Usuario**: nextjs (no-root por seguridad)

### mongodb
- **Puerto**: 27017
- **Imagen**: mongo:7.0-alpine
- **Credenciales**: Configurables via `.env`

## Variables de Entorno

El archivo `.env` controla la configuración:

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

### Cambiar credenciales

1. Edita `.env`
2. Levanta los servicios con `./start.sh`

**⚠️ Importante**: Para producción, cambia `MONGO_INITDB_ROOT_PASSWORD` a una contraseña fuerte.

## Comandos Útiles

### Ver logs
```bash
docker-compose logs -f lista-tareas
docker-compose logs -f mongodb
```

### Acceder a MongoDB
```bash
docker exec -it lista-tareas-mongodb mongosh -u root -p dev_password --authenticationDatabase admin
```

### Limpiar volúmenes (borrar datos)
```bash
docker-compose down -v
```

### Reconstruir imágenes
```bash
docker-compose build --no-cache
```

## Arquitectura

```
┌─────────────────────────────────────┐
│      lista-tareas-network           │
├─────────────────────────────────────┤
│                                     │
│  ┌──────────────┐   ┌────────────┐  │
│  │ lista-tareas │   │  mongodb   │  │
│  │ (Node.js)    │──│ (Database) │  │
│  │ :3000        │   │ :27017     │  │
│  └──────────────┘   └────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

## Health Checks

Ambos servicios incluyen health checks automáticos:

- **lista-tareas**: Verifica GET http://localhost:3000
- **mongodb**: Verifica `db.adminCommand('ping')`

## Volúmenes

Los datos de MongoDB se persisten en volúmenes de Docker:
- `mongodb_data`: Datos de la base de datos
- `mongodb_config`: Configuración de MongoDB

Estos volúmenes sobreviven al `docker-compose down` pero se eliminan con `docker-compose down -v`.

## Troubleshooting

### Error: "Connection refused"
- Verifica que MongoDB esté saludable: `docker-compose ps`
- Espera 10-15 segundos después de `docker-compose up`

### Error: "Port already in use"
- Cambia los puertos en `.env`:
  ```env
  APP_PORT=3001
  MONGODB_PORT=27018
  ```

### Limpiar todo y empezar de cero
```bash
docker-compose down -v
docker-compose up --build
```

## Despliegue en Producción

1. Actualiza `.env` con credenciales seguras
2. Establece `NODE_ENV=production`
3. Usa servicios gestionados para MongoDB en lugar del contenedor (opcional)
4. Configura backups para los volúmenes de datos
5. Implementa monitoreo y logs centralizados

## Referencias

- [Next.js Docker](https://nextjs.org/docs/deployment/docker)
- [MongoDB Docker](https://hub.docker.com/_/mongo)
- [Docker Compose](https://docs.docker.com/compose/)
