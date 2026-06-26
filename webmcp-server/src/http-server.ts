import express from "express";
import cors from "cors";
import { ObjectId } from "mongodb";
import {
  connectToDatabase,
  getTareasCollection,
  Tarea,
} from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = parseInt(process.env.HTTP_PORT || "3001", 10);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Listar herramientas disponibles
app.get("/tools", (_req, res) => {
  const tools = [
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
          titulo: {
            type: "string",
            description: "Título de la tarea",
          },
          descripcion: {
            type: "string",
            description: "Descripción de la tarea",
          },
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
          id: {
            type: "string",
            description: "ID de la tarea",
          },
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
          id: {
            type: "string",
            description: "ID de la tarea",
          },
          titulo: {
            type: "string",
            description: "Nuevo título",
          },
          descripcion: {
            type: "string",
            description: "Nueva descripción",
          },
          completada: {
            type: "boolean",
            description: "Marcar como completada o no",
          },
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
          id: {
            type: "string",
            description: "ID de la tarea a eliminar",
          },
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
          id: {
            type: "string",
            description: "ID de la tarea",
          },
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

  res.json({ tools });
});

// Ejecutar herramienta
app.post("/tools/:name/call", async (req, res) => {
  const { name } = req.params;
  const args = req.body;

  try {
    let result;

    switch (name) {
      case "listar_tareas":
        result = await handleListarTareas(args);
        break;
      case "crear_tarea":
        result = await handleCrearTarea(args);
        break;
      case "obtener_tarea":
        result = await handleObtenerTarea(args);
        break;
      case "actualizar_tarea":
        result = await handleActualizarTarea(args);
        break;
      case "eliminar_tarea":
        result = await handleEliminarTarea(args);
        break;
      case "marcar_completada":
        result = await handleMarcarCompletada(args);
        break;
      case "contar_tareas":
        result = await handleContarTareas(args);
        break;
      default:
        return res.status(404).json({ error: `Herramienta desconocida: ${name}` });
    }

    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    // Mapear errores conocidos a códigos HTTP claros (en vez de 500 genérico).
    let status = 500;
    if (/requerido|inv[aá]lido/i.test(message)) status = 400;
    else if (/no encontrada/i.test(message)) status = 404;
    res.status(status).json({ error: message });
  }
});

// Handlers de herramientas
async function handleListarTareas(args: any) {
  const collection = await getTareasCollection();
  const filter: any = {};

  if (args.completada !== undefined) {
    filter.completada = args.completada;
  }
  if (args.prioridad) {
    filter.prioridad = args.prioridad;
  }

  const tareas = await collection.find(filter).sort({ createdAt: -1 }).toArray();

  return {
    tareas: tareas.map((t) => ({
      ...t,
      _id: t._id?.toString(),
    })),
  };
}

async function handleCrearTarea(args: any) {
  if (!args.titulo) {
    throw new Error("El título es requerido");
  }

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

  return {
    tarea: {
      _id: result.insertedId.toString(),
      ...tarea,
    },
  };
}

async function handleObtenerTarea(args: any) {
  if (!args.id) {
    throw new Error("El ID es requerido");
  }

  const collection = await getTareasCollection();

  try {
    const tarea = await collection.findOne({
      _id: new ObjectId(args.id),
    });

    if (!tarea) {
      throw new Error(`Tarea no encontrada: ${args.id}`);
    }

    return {
      tarea: { ...tarea, _id: tarea._id?.toString() },
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes("Tarea no encontrada")) {
      throw error;
    }
    throw new Error(`ID inválido: ${args.id}`);
  }
}

async function handleActualizarTarea(args: any) {
  if (!args.id) {
    throw new Error("El ID es requerido");
  }

  const collection = await getTareasCollection();

  try {
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (args.titulo !== undefined) updateData.titulo = args.titulo;
    if (args.descripcion !== undefined) updateData.descripcion = args.descripcion;
    if (args.completada !== undefined) updateData.completada = args.completada;
    if (args.prioridad !== undefined) updateData.prioridad = args.prioridad;
    if (args.fechaVencimiento !== undefined) {
      updateData.fechaVencimiento = new Date(args.fechaVencimiento);
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(args.id) },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!result) {
      throw new Error(`Tarea no encontrada: ${args.id}`);
    }

    return {
      tarea: { ...result, _id: result._id?.toString() },
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes("Tarea no encontrada")) {
      throw error;
    }
    throw new Error(`ID inválido: ${args.id}`);
  }
}

async function handleEliminarTarea(args: any) {
  if (!args.id) {
    throw new Error("El ID es requerido");
  }

  const collection = await getTareasCollection();

  try {
    const result = await collection.deleteOne({
      _id: new ObjectId(args.id),
    });

    if (result.deletedCount === 0) {
      throw new Error(`Tarea no encontrada: ${args.id}`);
    }

    return {
      message: `Tarea eliminada exitosamente: ${args.id}`,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes("Tarea no encontrada")) {
      throw error;
    }
    throw new Error(`ID inválido: ${args.id}`);
  }
}

async function handleMarcarCompletada(args: any) {
  if (!args.id) {
    throw new Error("El ID es requerido");
  }

  const collection = await getTareasCollection();

  try {
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(args.id) },
      {
        $set: {
          completada: args.completada,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );

    if (!result) {
      throw new Error(`Tarea no encontrada: ${args.id}`);
    }

    return {
      tarea: { ...result, _id: result._id?.toString() },
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes("Tarea no encontrada")) {
      throw error;
    }
    throw new Error(`ID inválido: ${args.id}`);
  }
}

async function handleContarTareas(args: any) {
  const collection = await getTareasCollection();
  const filter: any = {};

  if (args.completada !== undefined) {
    filter.completada = args.completada;
  }

  const count = await collection.countDocuments(filter);

  return {
    total: count,
    filtro: Object.keys(filter).length > 0 ? filter : null,
  };
}

export function startHttpServer() {
  app.listen(PORT, "0.0.0.0", () => {
    console.error(`[lista-tareas-webmcp] HTTP server listening on port ${PORT}`);
  });
}
