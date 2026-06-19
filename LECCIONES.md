# Lecciones aprendidas — reglas reutilizables

Reglas destiladas de la dockerización y despliegue de este proyecto (2026-06-12).
Detalle completo y contexto en [RETROSPECTIVA.md](RETROSPECTIVA.md).

## Docker

1. **Valida el compose antes de levantar:** `docker compose config --quiet`.
2. **En `.dockerignore` usa patrones `**/`** (`**/node_modules`, `**/.next`) si la app vive en un subdirectorio — los patrones simples solo aplican a la raíz del contexto.
3. **Nunca excluyas del contexto `package-lock.json` ni `tsconfig.json`:** sin el primero `npm ci` falla; sin el segundo el build no chequea TypeScript (y oculta errores reales).
4. **En healthchecks usa `127.0.0.1`, no `localhost`:** en Alpine resuelve a IPv6 y el servidor puede escuchar solo IPv4.
5. **Pinea versiones de imágenes** (`mongo:8`, no `latest`) y usa `mongosh` (el binario `mongo` no existe en Mongo 6+).
6. **Para Next.js en Docker usa `output: "standalone"`:** imagen mínima sin `node_modules`, arranque con `node server.js`.
7. **Haz las verificaciones baratas antes que las caras:** `npx tsc --noEmit` local (segundos) antes de un build de Docker (minutos).
8. **Publica los puertos de las BD solo en `127.0.0.1`** para no exponerlos a la red.

## CI/CD y plataformas de despliegue

9. **El proyecto de referencia ES el contrato:** no copies solo su CI; lee su código para extraer variables de entorno esperadas, puerto, ubicación del Dockerfile y convenciones.
10. **Replica el patrón de producción en local** (mismos nombres de variables, mismo modelo de usuarios de BD) — la paridad dev/prod evita sorpresas en el deploy.
11. **Si no se crea ningún pipeline tras un push, linta contra el servidor:** `glab api "projects/<id>/ci/lint?ref=<rama>&dry_run=true"` — dice la causa exacta (p. ej. "pipeline would have been empty" por reglas que solo corren en `main`).
12. **Alinea el nombre de la rama con la convención de la plataforma** (`main` vs `master`) antes de empezar.
13. **Los nombres de proyecto que acaban en un hostname no pueden llevar puntos** ni mayúsculas: un certificado wildcard solo cubre un nivel de subdominio.
14. **Pipeline en verde ≠ app funcionando:** verifica siempre con una petición real (smoke test de lectura Y escritura).
15. **Comprueba `glab auth status` al inicio** de cualquier sesión que toque CI/CD — un token revocado bloquea todo el diagnóstico.

## Método de trabajo

16. **Verifica de punta a punta en cada fase** antes de pasar a la siguiente; no acumules suposiciones.
17. **Consulta la documentación de la versión que tienes instalada** (Next 16 la trae en `node_modules/next/dist/docs/`), no la de memoria.
18. **Diagnostica dentro del contenedor** (`docker exec` + el comando del healthcheck a mano, `netstat -tln`) cuando el estado no cuadre con lo observado desde fuera.
