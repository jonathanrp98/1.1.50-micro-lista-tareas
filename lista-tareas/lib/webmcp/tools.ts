// Definiciones y ejecución de las herramientas WebMCP, DENTRO de la app Next.js.
//
// Antes esto vivía en un servidor aparte (webmcp-server, puerto 3001) que la
// plataforma de despliegue no puede exponer (solo despliega el contenedor de la
// app en el puerto 3000). Al portarlo aquí, las tools corren en el mismo origen
// que la app, así el inspector escribe en la BD de producción sin CORS ni
// problemas de contenido mixto (HTTP↔HTTPS).
//
// Reusa la misma conexión a Mongo que el resto de la app (lib/db/mongodb.ts).

import { ObjectId } from "mongodb";
import { getTareasCollection } from "@/lib/db/mongodb";
import { Tarea } from "@/types/tarea";

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

// Lista de tools expuestas al inspector (esquemas idénticos a los del antiguo
// webmcp-server, para no romper la integración existente).
export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    name: "listar_tareas",
    description:
      "Lista todas las tareas, opcionalmente filtradas por estado de completación y prioridad",
    inputSchema: {
      type: "object",
      properties: {
        completada: {
          type: "boolean",
          description: "Filtrar solo tareas completadas o no completadas",
        },
        prioridad: {
          type: "string",
          enum: ["baja", "media", "alta"],
          description: "Filtrar por nivel de prioridad",
        },
      },
    },
  },
  {
    name: "crear_tarea",
    description: "Crea una nueva tarea",
    inputSchema: {
      type: "object",
      properties: {
        titulo: { type: "string", description: "Título de la tarea" },
        descripcion: { type: "string", description: "Descripción de la tarea" },
        prioridad: {
          type: "string",
          enum: ["baja", "media", "alta"],
          description: "Nivel de prioridad (default: media)",
        },
        fechaVencimiento: {
          type: "string",
          description: "Fecha de vencimiento en formato ISO (ej: 2026-06-30)",
        },
      },
      required: ["titulo"],
    },
  },
  {
    name: "obtener_tarea",
    description: "Obtiene una tarea por su ID",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "ID de la tarea" },
      },
      required: ["id"],
    },
  },
  {
    name: "actualizar_tarea",
    description: "Actualiza una tarea existente",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "ID de la tarea" },
        titulo: { type: "string", description: "Nuevo título" },
        descripcion: { type: "string", description: "Nueva descripción" },
        completada: { type: "boolean", description: "Marcar como completada o no" },
        prioridad: {
          type: "string",
          enum: ["baja", "media", "alta"],
          description: "Nuevo nivel de prioridad",
        },
        fechaVencimiento: {
          type: "string",
          description: "Nueva fecha de vencimiento",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "eliminar_tarea",
    description: "Elimina una tarea por su ID",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "ID de la tarea a eliminar" },
      },
      required: ["id"],
    },
  },
  {
    name: "marcar_completada",
    description: "Marca una tarea como completada o incompleta",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "ID de la tarea" },
        completada: {
          type: "boolean",
          description: "true para completada, false para incompleta",
        },
      },
      required: ["id", "completada"],
    },
  },
  {
    name: "contar_tareas",
    description: "Cuenta el total de tareas, opcionalmente filtradas",
    inputSchema: {
      type: "object",
      properties: {
        completada: {
          type: "boolean",
          description: "Contar solo tareas completadas o no completadas",
        },
      },
    },
  },
];

// Error con código HTTP asociado, para que la ruta lo mapee sin adivinar.
export class ToolError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
    this.name = "ToolError";
  }
}

// Ejecuta una tool por nombre. Devuelve un objeto serializable o lanza ToolError.
export async function callTool(
  name: string,
  args: Record<string, any>
): Promise<unknown> {
  switch (name) {
    case "listar_tareas":
      return handleListarTareas(args);
    case "crear_tarea":
      return handleCrearTarea(args);
    case "obtener_tarea":
      return handleObtenerTarea(args);
    case "actualizar_tarea":
      return handleActualizarTarea(args);
    case "eliminar_tarea":
      return handleEliminarTarea(args);
    case "marcar_completada":
      return handleMarcarCompletada(args);
    case "contar_tareas":
      return handleContarTareas(args);
    default:
      throw new ToolError(`Herramienta desconocida: ${name}`, 404);
  }
}

// Convierte un id de string a ObjectId, con error 400 claro si es inválido.
function toObjectId(id: unknown): ObjectId {
  if (!id) throw new ToolError("El ID es requerido", 400);
  if (!ObjectId.isValid(id as string)) {
    throw new ToolError(`ID inválido: ${id}`, 400);
  }
  return new ObjectId(id as string);
}

async function handleListarTareas(args: Record<string, any>) {
  const collection = await getTareasCollection();
  const filter: Record<string, unknown> = {};

  if (args.completada !== undefined) filter.completada = args.completada;
  if (args.prioridad) filter.prioridad = args.prioridad;

  const tareas = await collection.find(filter).sort({ createdAt: -1 }).toArray();

  return {
    tareas: tareas.map((t) => ({ ...t, _id: t._id?.toString() })),
  };
}

async function handleCrearTarea(args: Record<string, any>) {
  if (!args.titulo) throw new ToolError("El título es requerido", 400);

  const collection = await getTareasCollection();
  const ahora = new Date();

  const tarea: Tarea = {
    titulo: args.titulo,
    descripcion: args.descripcion || "",
    completada: false,
    prioridad: args.prioridad || "media",
    fechaVencimiento: args.fechaVencimiento
      ? new Date(args.fechaVencimiento)
      : undefined,
    createdAt: ahora,
    updatedAt: ahora,
  };

  const result = await collection.insertOne(tarea);

  return { tarea: { _id: result.insertedId.toString(), ...tarea } };
}

async function handleObtenerTarea(args: Record<string, any>) {
  const _id = toObjectId(args.id);
  const collection = await getTareasCollection();

  const tarea = await collection.findOne({ _id });
  if (!tarea) throw new ToolError(`Tarea no encontrada: ${args.id}`, 404);

  return { tarea: { ...tarea, _id: tarea._id?.toString() } };
}

async function handleActualizarTarea(args: Record<string, any>) {
  const _id = toObjectId(args.id);
  const collection = await getTareasCollection();

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (args.titulo !== undefined) updateData.titulo = args.titulo;
  if (args.descripcion !== undefined) updateData.descripcion = args.descripcion;
  if (args.completada !== undefined) updateData.completada = args.completada;
  if (args.prioridad !== undefined) updateData.prioridad = args.prioridad;
  if (args.fechaVencimiento !== undefined) {
    updateData.fechaVencimiento = new Date(args.fechaVencimiento);
  }

  const result = await collection.findOneAndUpdate(
    { _id },
    { $set: updateData },
    { returnDocument: "after" }
  );

  if (!result) throw new ToolError(`Tarea no encontrada: ${args.id}`, 404);

  return { tarea: { ...result, _id: result._id?.toString() } };
}

async function handleEliminarTarea(args: Record<string, any>) {
  const _id = toObjectId(args.id);
  const collection = await getTareasCollection();

  const result = await collection.deleteOne({ _id });
  if (result.deletedCount === 0) {
    throw new ToolError(`Tarea no encontrada: ${args.id}`, 404);
  }

  return { message: `Tarea eliminada exitosamente: ${args.id}` };
}

async function handleMarcarCompletada(args: Record<string, any>) {
  const _id = toObjectId(args.id);
  const collection = await getTareasCollection();

  const result = await collection.findOneAndUpdate(
    { _id },
    { $set: { completada: args.completada, updatedAt: new Date() } },
    { returnDocument: "after" }
  );

  if (!result) throw new ToolError(`Tarea no encontrada: ${args.id}`, 404);

  return { tarea: { ...result, _id: result._id?.toString() } };
}

async function handleContarTareas(args: Record<string, any>) {
  const collection = await getTareasCollection();
  const filter: Record<string, unknown> = {};

  if (args.completada !== undefined) filter.completada = args.completada;

  const count = await collection.countDocuments(filter);

  return {
    total: count,
    filtro: Object.keys(filter).length > 0 ? filter : null,
  };
}
