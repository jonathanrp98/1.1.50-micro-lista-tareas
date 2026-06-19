# 🔍 Guía: Instalar y usar WebMCP Inspector

Esta guía te muestra cómo configurar webmcp_inspector para probar tu servidor WebMCP localmente.

## Requisitos

- Chrome 120+
- Node.js 18+
- El servidor WebMCP corriendo (`./start.sh`)

## Paso 1: Clonar webmcp_inspector

```bash
cd /tmp
git clone https://github.com/mr-shitij/webmcp_inspector.git
cd webmcp_inspector
```

## Paso 2: Instalar dependencias y compilar

```bash
npm install
npm run build
```

Esto creará una carpeta `dist/` con la extensión compilada.

## Paso 3: Habilitar WebMCP en Chrome

1. Abre `chrome://flags/#enable-webmcp-testing` en Chrome
2. Cambia la opción a **Enabled**
3. **Reinicia Chrome**

## Paso 4: Cargar la extensión en Chrome

1. Abre `chrome://extensions/`
2. Habilita **Developer mode** (arriba a la derecha)
3. Click **Load unpacked**
4. Selecciona la carpeta `/tmp/webmcp_inspector/dist/`

Deberías ver la extensión con el ícono de WebMCP Inspector.

## Paso 5: Iniciar el servidor WebMCP

En una terminal en el directorio del proyecto:

```bash
./start.sh
```

Esto levanta MongoDB, la app y el servidor WebMCP en los puertos:
- **3000**: Aplicación Next.js
- **3001**: Servidor WebMCP HTTP

Verifica que el servidor está corriendo:

```bash
curl http://localhost:3001/health
# {"status": "ok"}
```

## Paso 6: Abrir la página de prueba

Abre uno de estos URLs en Chrome:

### Opción A: Página de prueba local

Navega a la página de prueba incluida (requiere un servidor HTTP local):

```bash
# En otra terminal, desde webmcp-server/
python3 -m http.server 8000
```

Luego abre: `http://localhost:8000/test.html`

### Opción B: DataURL (sin servidor adicional)

Copia y pega esto en la consola del navegador abierto en cualquier página:

```javascript
// Expone el servidor HTTP como API WebMCP
navigator.modelContext = {
  async callTool(name, args) {
    const res = await fetch('http://localhost:3001/tools/' + name + '/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      mode: 'cors'
    });
    return res.json();
  },
  async listTools() {
    const res = await fetch('http://localhost:3001/tools', { mode: 'cors' });
    return res.json();
  }
};
```

## Paso 7: Usar WebMCP Inspector

1. **Abre el panel lateral:**
   - Click en el ícono de WebMCP Inspector en la toolbar de Chrome (arriba a la derecha)
   - O presiona `Ctrl+Shift+J` (Cmd+Shift+J en Mac)

2. **Verás tres tabs:**
   - **Tools**: Lista todas las herramientas MCP disponibles
   - **AI Chat**: Chat asistido (requiere API key)
   - **Settings**: Configuración

3. **Ejecutar herramientas:**
   - En la pestaña **Tools**, busca la herramienta que quieres usar
   - Click en ella para expandir el formulario
   - Rellena los parámetros
   - Click **Execute**
   - Ve el resultado en tiempo real

## Herramientas disponibles

### listar_tareas
Lista todas las tareas con filtros opcionales.

**Parámetros:**
- `completada` (boolean, opcional): Filtrar por estado
- `prioridad` (string, opcional): `baja`, `media` o `alta`

### crear_tarea
Crea una nueva tarea.

**Parámetros requeridos:**
- `titulo` (string): Título de la tarea

**Parámetros opcionales:**
- `descripcion` (string)
- `prioridad` (string): Default `media`
- `fechaVencimiento` (string): Formato ISO `YYYY-MM-DD`

### obtener_tarea
Obtiene una tarea específica.

**Parámetros:**
- `id` (string, requerido): ID de MongoDB

### actualizar_tarea
Actualiza una tarea existente.

**Parámetros:**
- `id` (string, requerido): ID de la tarea
- Otros campos opcionales: `titulo`, `descripcion`, `completada`, `prioridad`, `fechaVencimiento`

### eliminar_tarea
Elimina una tarea.

**Parámetros:**
- `id` (string, requerido): ID de la tarea

### marcar_completada
Marca una tarea como completada o incompleta.

**Parámetros:**
- `id` (string, requerido)
- `completada` (boolean, requerido): `true` o `false`

### contar_tareas
Cuenta el total de tareas.

**Parámetros:**
- `completada` (boolean, opcional): Contar solo completadas o incompletas

## Ejemplos de uso

### Ejemplo 1: Listar tareas incompletas de alta prioridad

1. En **Tools**, busca `listar_tareas`
2. Rellena:
   - `completada`: `false`
   - `prioridad`: `alta`
3. Click **Execute**
4. Ve la lista en el resultado

### Ejemplo 2: Crear una tarea

1. En **Tools**, busca `crear_tarea`
2. Rellena:
   - `titulo`: "Revisar PR #123"
   - `descripcion`: "Revisar y mergear cambios"
   - `prioridad`: "alta"
   - `fechaVencimiento`: "2026-06-25"
3. Click **Execute**
4. Se crea la tarea en MongoDB

### Ejemplo 3: Actualizar una tarea

1. Copia el `_id` de una tarea (ve el resultado de listar)
2. En **Tools**, busca `actualizar_tarea`
3. Rellena:
   - `id`: El ID que copiaste
   - `completada`: `true`
4. Click **Execute**

## Solución de problemas

### "WebMCP testing APIs not available"

- ✅ Abre `chrome://flags/#enable-webmcp-testing`
- ✅ Cambia a **Enabled**
- ✅ Reinicia Chrome completamente
- ✅ Recarga la página

### "Failed to fetch from localhost:3001"

- ✅ Verifica que el servidor está corriendo: `curl http://localhost:3001/health`
- ✅ Asegúrate que MongoDB está saludable
- ✅ Revisa los logs: `docker logs lista-tareas-webmcp`

### "CORS error"

- ✅ El servidor tiene CORS habilitado
- ✅ Intenta desde `http://localhost` (no `https://`)
- ✅ Revisa la consola del navegador para detalles

### Extensión no aparece

- ✅ Verifica Developer mode está habilitado
- ✅ Recarga la carpeta `dist/` si hay cambios
- ✅ Reinicia Chrome

## API REST directa (sin extensión)

También puedes llamar directamente al servidor HTTP usando curl:

```bash
# Listar tareas
curl -X POST http://localhost:3001/tools/listar_tareas/call \
  -H "Content-Type: application/json" \
  -d '{}'

# Crear tarea
curl -X POST http://localhost:3001/tools/crear_tarea/call \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Mi tarea",
    "prioridad": "alta"
  }'

# Health check
curl http://localhost:3001/health
```

## Resources

- 📖 [Documentación oficial de webmcp_inspector](https://github.com/mr-shitij/webmcp_inspector)
- 📡 [WebMCP Spec](https://webmachinelearning.github.io/webmcp/)
- 🛠️ [Servidor WebMCP local](./webmcp-server/README.md)
