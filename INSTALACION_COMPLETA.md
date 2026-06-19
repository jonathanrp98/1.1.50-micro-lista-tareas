# ✅ Instalación Completada - WebMCP Inspector Setup

Todo está listo para probar webmcp_inspector con tu servidor.

## 📦 Estado actual

✅ **Servidor WebMCP**: Corriendo en `http://localhost:3001`
✅ **MongoDB**: Corriendo en Docker
✅ **webmcp_inspector**: Compilada en `/tmp/webmcp_inspector/dist/`
✅ **test.html**: Copiada a la carpeta de la extensión

## 🚀 Próximos pasos

### 1️⃣ Habilitar WebMCP en Chrome

```
chrome://flags/#enable-webmcp-testing
```

- Cambia la opción a **Enabled**
- **Reinicia Chrome completamente**

### 2️⃣ Cargar la extensión

1. Abre `chrome://extensions/`
2. Habilita **Developer mode** (switch arriba a la derecha)
3. Click **Load unpacked**
4. Selecciona: `/tmp/webmcp_inspector/dist/`

Deberías ver la extensión con el ícono de WebMCP.

### 3️⃣ Servir la página de prueba (opcional pero recomendado)

En una terminal nueva:

```bash
/tmp/start_webmcp_test_server.sh
```

Luego abre en Chrome: **http://localhost:8000/test.html**

### 4️⃣ Usar webmcp_inspector

**Opción A: Desde la página de prueba**
1. Abre http://localhost:8000/test.html en Chrome
2. Click en el ícono de webmcp_inspector (toolbar de Chrome)
3. Verás las herramientas listadas
4. Ejecuta cualquier herramienta

**Opción B: Desde cualquier página**
1. Abre https://developer.chrome.com/ (o cualquier HTTPS)
2. Abre DevTools (F12)
3. Consola -> ejecuta:
```javascript
navigator.modelContext = {
  async callTool(name, args) {
    const res = await fetch('http://localhost:3001/tools/' + name + '/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args), mode: 'cors'
    });
    return res.json();
  },
  async listTools() {
    return (await fetch('http://localhost:3001/tools', {mode:'cors'})).json();
  }
};
```
4. Abre el panel lateral de webmcp_inspector (ícono en toolbar)
5. Verás las herramientas disponibles

## 🛠️ Herramientas disponibles

### listar_tareas
Lista todas las tareas (filtros opcionales: `completada`, `prioridad`)

### crear_tarea ⭐
Crea una nueva tarea
- Requerido: `titulo`
- Opcional: `descripcion`, `prioridad`, `fechaVencimiento`

### obtener_tarea
Obtiene una tarea por ID

### actualizar_tarea
Actualiza una tarea existente

### eliminar_tarea
Elimina una tarea

### marcar_completada
Marca tarea como completada/incompleta

### contar_tareas
Cuenta el total de tareas

## 📝 Prueba rápida (sin extensión)

Desde terminal:

```bash
# Listar tareas
curl -X POST http://localhost:3001/tools/listar_tareas/call \
  -H "Content-Type: application/json" -d '{}'

# Crear tarea
curl -X POST http://localhost:3001/tools/crear_tarea/call \
  -H "Content-Type: application/json" \
  -d '{"titulo": "Mi tarea", "prioridad": "alta"}'

# Health check
curl http://localhost:3001/health
```

## 🔍 Solución de problemas

**❌ "WebMCP testing APIs not available"**
- Abre chrome://flags/#enable-webmcp-testing
- Cambia a Enabled y reinicia Chrome

**❌ "Failed to fetch from localhost:3001"**
- Verifica: `curl http://localhost:3001/health`
- Revisa logs: `docker logs lista-tareas-webmcp`

**❌ Extension no aparece**
- Verifica Developer mode está ON
- Intenta cargar nuevamente la carpeta dist/

## 📂 Ubicaciones importantes

- **Extensión compilada**: `/tmp/webmcp_inspector/dist/`
- **Página de prueba**: `/tmp/webmcp_inspector/dist/test.html`
- **Código del servidor**: `/home/jonathanrp98/codecrypto/projects/1.1.50-micro-lista-tareas/webmcp-server/`
- **Documentación**: `/home/jonathanrp98/codecrypto/projects/1.1.50-micro-lista-tareas/WEBMCP_INSPECTOR_SETUP.md`

## 🎉 ¡Todo listo!

El servidor WebMCP está corriendo, webmcp_inspector está compilada y lista para cargar en Chrome.

Solo falta:
1. Habilitar WebMCP testing en Chrome
2. Cargar la extensión
3. ¡Disfrutar!

