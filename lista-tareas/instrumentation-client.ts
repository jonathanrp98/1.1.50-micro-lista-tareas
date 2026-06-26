// Registro de herramientas WebMCP para la extensión webmcp_inspector.
//
// Este fichero lo ejecuta Next.js en el navegador (antes de la hidratación) en
// CUALQUIER página de la app, así que estando en http://localhost:3000/ el
// inspector detecta las tools directamente.
//
// Lee las definiciones de la PROPIA app (rutas /api/webmcp/*, mismo origen) y
// registra cada tool en la API NATIVA navigator.modelContext (activada por el
// flag chrome://flags/#enable-webmcp-testing). No se puede sobrescribir el
// objeto: el content script de la extensión vive en un mundo aislado y solo ve
// la API nativa, por eso hay que registrar las tools con
// provideContext/registerTool.
//
// IMPORTANTE: usamos URL relativa (mismo origen). Antes esto apuntaba a un
// servidor aparte (http://localhost:3001), pero la plataforma de despliegue
// solo expone el contenedor de la app (puerto 3000): en producción el navegador
// nunca alcanzaba el 3001 y las tools no escribían en la BD. Al ir al mismo
// origen funciona igual en local y en producción (HTTPS), sin CORS ni contenido
// mixto. NEXT_PUBLIC_WEBMCP_URL queda como override opcional (vacío = mismo
// origen).

const WEBMCP_URL = process.env.NEXT_PUBLIC_WEBMCP_URL || "";

interface ToolDef {
  name: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
}

async function callBackend(name: string, args: unknown) {
  const res = await fetch(`${WEBMCP_URL}/api/webmcp/tools/${name}/call`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(args || {}),
    mode: "cors",
  });
  const data = await res.json().catch(() => ({}));
  // Si el servidor devolvió error, mostrarlo como contenido legible (isError)
  // en vez de lanzar una excepción que el inspector oculta como "UnknownError".
  if (!res.ok) {
    const msg = data?.error || `HTTP ${res.status}: ${res.statusText}`;
    return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
  }
  // Si la tool modificó datos, avisar a la UI de React para que se refresque
  // sola (la app escucha "tareas:changed" en useTareas).
  const MUTATING = ["crear_tarea", "actualizar_tarea", "eliminar_tarea", "marcar_completada"];
  if (MUTATING.includes(name)) {
    window.dispatchEvent(new CustomEvent("tareas:changed"));
  }
  // Formato que espera el inspector.
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}

async function registerWebMCPTools() {
  // La API nativa solo existe con el flag de Chrome activo.
  const api = (navigator as unknown as { modelContext?: any }).modelContext;
  if (!api) {
    console.info(
      "[WebMCP] navigator.modelContext no disponible. Activa " +
        "chrome://flags/#enable-webmcp-testing y reinicia Chrome para ver las tools."
    );
    return;
  }

  let toolDefs: ToolDef[];
  try {
    const res = await fetch(`${WEBMCP_URL}/api/webmcp/tools`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    toolDefs = (await res.json()).tools || [];
  } catch (error) {
    console.warn(`[WebMCP] No se pudo leer tools de ${WEBMCP_URL || "(mismo origen)"}/api/webmcp/tools:`, error);
    return;
  }

  const tools = toolDefs.map((def) => ({
    name: def.name,
    description: def.description || "",
    inputSchema: def.inputSchema || { type: "object", properties: {} },
    execute: (args: unknown) => callBackend(def.name, args),
  }));

  if (typeof api.provideContext === "function") {
    api.provideContext({ tools });
  } else if (typeof api.registerTool === "function") {
    tools.forEach((t) => api.registerTool(t));
  } else {
    console.warn(
      "[WebMCP] navigator.modelContext no expone provideContext ni registerTool."
    );
    return;
  }

  console.info(`[WebMCP] ${tools.length} herramientas registradas.`);
}

// No bloquear el arranque: lanzar en segundo plano y tragar errores.
registerWebMCPTools().catch((e) => console.warn("[WebMCP] error registrando:", e));
