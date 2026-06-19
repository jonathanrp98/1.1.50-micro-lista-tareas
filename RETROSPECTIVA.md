# Retrospectiva — Dockerización y despliegue de `lista-tareas`

**Fecha:** 2026-06-12
**Proyecto:** 1-1-50-micro-lista-tareas (Next.js 16 + MongoDB)
**Resultado:** ✅ Desplegado en producción → https://jonathanrodriguez981207-1-1-50-micro-lista-tareas.alumnos.codecrypto.academy

---

## 1. Objetivo de la sesión

1. Levantar la aplicación con Docker Compose sin consumir recursos locales (todo dentro de contenedores).
2. Desplegarla en el ambiente productivo de la plataforma de CI/CD del curso, guiándose por el proyecto de referencia `jviejo2026-test-cicd`.

Ambos objetivos se cumplieron y se verificaron de punta a punta (CRUD real contra la base de datos de producción).

## 2. Línea de tiempo

| Fase | Qué se hizo | Resultado |
|------|-------------|-----------|
| Docker local | Corregir compose roto, `.dockerignore`, Dockerfile multi-stage con `output: standalone` | Imagen de 246 MB, stack `healthy` |
| Conexión externa | Cadena de conexión para MongoDB Compass con `authSource=admin` | Verificada |
| Adaptación a la plataforma | Contrato de variables `MONGO_*`, Dockerfile en raíz, usuario de BD en su propia base | Paridad local/producción |
| Despliegue | Diagnóstico de pipeline vacío, renombrado de rama y de proyecto | Pipeline #4 en verde, app pública |

## 3. Incidencias y causas raíz

Cada problema encontrado, su causa real y la lección que deja:

### 3.1 `docker-compose.yml` inválido
- **Síntoma:** el stack ni arrancaba.
- **Causa raíz:** un `-` huérfano en la lista de volúmenes (YAML inválido) y healthcheck con el binario `mongo`, eliminado en Mongo 6+.
- **Lección:** validar siempre con `docker compose config --quiet` antes de `up`; usar `mongosh` y versiones pineadas (`mongo:8`), nunca `latest`.

### 3.2 El contexto de build enviaba `node_modules` local completo
- **Síntoma:** builds lentos; el objetivo "no consumir nada local" no se cumplía.
- **Causa raíz:** los patrones de `.dockerignore` (`node_modules/`, `.next/`) solo aplican a la raíz del contexto; la app vive en un subdirectorio. Hacían falta patrones `**/node_modules`.
- **Lección:** en monorepos o apps en subcarpeta, usar `**/` en `.dockerignore` y comprobar el tamaño del contexto en la salida del build.

### 3.3 `.dockerignore` excluía ficheros necesarios para el build
- **Síntoma:** `npm ci` y el type-check fallarían/quedaban silenciosamente desactivados.
- **Causa raíz:** excluía `package-lock.json` (imprescindible para `npm ci`) y `tsconfig.json` (sin él, `next build` no chequea TypeScript). Al corregirlo afloró un **error de tipos real** en `app/api/tareas/route.ts` que llevaba oculto desde el inicio.
- **Lección:** un build "que pasa" no es lo mismo que un build correcto; excluir ficheros de configuración del contexto puede desactivar validaciones sin avisar.

### 3.4 Healthcheck `unhealthy` con la app funcionando
- **Síntoma:** contenedor marcado `unhealthy` pero `curl` desde el host respondía 200.
- **Causa raíz:** en Alpine, `wget localhost` resuelve a IPv6 (`::1`) y el server de Next standalone solo escuchaba IPv4.
- **Lección:** en healthchecks usar siempre `127.0.0.1`, nunca `localhost`. Diagnóstico útil: ejecutar el healthcheck a mano con `docker exec` y mirar sockets con `netstat -tln`.

### 3.5 La app no cumplía el contrato de la plataforma
- **Síntoma:** habría fallado en producción aunque el pipeline pasara.
- **Causa raíz:** la app leía `MONGODB_URI` con fallback hardcodeado; la plataforma inyecta `MONGO_HOST/PORT/USER/PASSWORD/DB` y crea el usuario **dentro de la BD de la app** (`authSource=<bd>`, no `admin`). Además exige el `Dockerfile` en la raíz del repo.
- **Lección:** ante una plataforma de despliegue, el proyecto de referencia ES el contrato: leer su código (no solo copiar su CI) para extraer variables esperadas, puertos y convenciones. Replicar el patrón en local (sidecar `createmongouser`) da paridad dev/prod.

### 3.6 Pipeline "invisible": no se creaba para los commits nuevos
- **Síntoma:** push correcto pero ningún pipeline en GitLab.
- **Causa raíz:** todos los jobs de las plantillas tienen `rules: if $CI_COMMIT_BRANCH == "main"` y el repo usaba `master` → pipeline resultante vacío → GitLab no lo crea. El lint del servidor (`/ci/lint?ref=...&dry_run=true`) lo dijo textualmente: *"The resulting pipeline would have been empty"*.
- **Lección:** cuando "no hay pipeline", lintar el CI contra el servidor con el API es el camino más corto. Y alinear el nombre de rama con la convención de la plataforma antes de empezar.

### 3.7 App desplegada pero inaccesible (TLS)
- **Síntoma:** deploy en verde, URL sin responder (curl exit 60; con `-k`, 404).
- **Causa raíz:** el nombre del proyecto `1.1.50-micro-lista-tareas` contiene **puntos**; la URL `<usuario>-<proyecto>.alumnos.codecrypto.academy` quedaba con subniveles que el certificado wildcard (un solo nivel) no cubre y que Traefik no enrutaba. Se renombró el proyecto a `1-1-50-micro-lista-tareas`.
- **Lección:** los nombres de proyecto destinados a formar parte de un hostname no pueden llevar puntos ni mayúsculas. Verificar el despliegue con una petición real, no solo con el pipeline en verde.

## 4. Qué salió bien

- **Verificación end-to-end en cada fase:** nunca se dio nada por terminado sin una prueba real (CRUD por API, datos persistiendo tras reinicio, smoke test en producción con creación y borrado).
- **Consultar la documentación de la versión real** (Next 16 trae docs en `node_modules/next/dist/docs/`) en vez de asumir convenciones de versiones anteriores → `output: standalone` correcto a la primera.
- **Type-check local rápido antes de rebuilds lentos de Docker** (`npx tsc --noEmit`): ahorró ciclos de build de varios minutos.
- **Diagnóstico por API de GitLab** (`glab api`) en lugar de prueba y error a ciegas: el lint del servidor dio la causa exacta en una llamada.

## 5. Qué mejorar

- **El token de GitLab estaba revocado** y bloqueó el diagnóstico un buen rato (incluyó un ida y vuelta para re-autenticar). → Verificar `glab auth status` al inicio de cualquier sesión que toque CI/CD.
- **El nombre del proyecto se decidió sin conocer las restricciones de la plataforma** → revisar convenciones de nombres (DNS-safe) antes de crear el repo.
- **Quedó un contenedor huérfano** en la VM de alumnos con el nombre antiguo (pre-renombrado); requiere acción del instructor.
- **Rama `master` antigua sin borrar** en GitLab (acción pendiente, 1 minuto).

## 6. Coste de tokens y contexto

> Los importes exactos los muestra Claude Code con el comando `/cost` (API) o en la página de uso de tu plan; el asistente no puede ver la facturación. Ejecútalo al cerrar la sesión y anota aquí el dato real: **coste sesión: `____`**.

Análisis cualitativo de dónde se fue el contexto en esta sesión (~80 llamadas a herramientas):

| Consumo | Fuente | Cómo reducirlo la próxima vez |
|---------|--------|-------------------------------|
| Alto | Builds de Docker repetidos (4 builds, logs largos) | Type-check y lint locales ANTES del build; filtrar logs con `tail` |
| Alto | Diagnóstico iterativo del healthcheck y del TLS | Conocer los patrones (este fichero) evita repetir la investigación |
| Medio | Lectura de docs de Next y plantillas de CI | Inevitable y rentable: evitó errores caros |
| Medio | Esperas de pipeline | Se usaron monitores en segundo plano (correcto: no queman contexto en polling) |
| Bajo | Ida y vuelta por la autenticación de glab | `glab auth status` al empezar |

**Patrones que ahorraron contexto:** ejecutar verificaciones baratas antes que las caras, leer solo fragmentos de ficheros grandes, monitores en background para esperas largas, y guardar las lecciones en memoria persistente para no re-derivarlas en futuras sesiones.

## 7. Acciones

| # | Acción | Responsable | Estado |
|---|--------|-------------|--------|
| 1 | Borrar rama `master` en GitLab (Repository → Branches) | Jonathan | Pendiente |
| 2 | Pedir al instructor borrar el contenedor huérfano `...1.1.50...` de la VM | Jonathan | Pendiente |
| 3 | Anotar el coste real de la sesión con `/cost` en la sección 6 | Jonathan | Pendiente |
| 4 | Commitear y pushear esta retrospectiva y los cambios pendientes | Jonathan | Pendiente |
| 5 | Usar la skill `/retrospectiva` al cerrar los próximos proyectos | Jonathan | Continuo |
