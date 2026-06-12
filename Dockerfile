# Dockerfile en la raíz: es el que construye la plataforma de CI/CD (build-deploy.yml).
# La app vive en lista-tareas/, el contexto de build es la raíz del repo.

# ---- Build stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# Instalar dependencias con el lockfile para builds reproducibles
COPY lista-tareas/package.json lista-tareas/package-lock.json ./
RUN npm ci

# Copiar código fuente y compilar
COPY lista-tareas/ .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---- Production stage ----
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

LABEL maintainer="Lista Tareas Team"
LABEL description="Lista Tareas - Task Management App"

# Usuario no-root por seguridad
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# El output standalone incluye server.js y solo los node_modules necesarios
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:3000/ || exit 1

CMD ["node", "server.js"]
