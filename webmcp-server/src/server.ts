import {
  StdioServerTransport,
} from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  Server,
} from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { ObjectId } from "mongodb";
import {
  connectToDatabase,
  getTareasCollection,
  closeDatabase,
  Tarea,
} from "./db.js";
import { startHttpServer } from "./http-server.js";

const server = new Server({
  name: "lista-tareas-webmcp",
  version: "1.0.0",
});

const tools: Tool[] = [
  {
    name: "listar_tareas",
    description:
      "Lista todas las tareas, opcionalmente filtradas por estado de completación y prioridad",
    inputSchema: {
      type: "object" as const,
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
      type: "object" as const,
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
      type: "object" as const,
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
      type: "object" as const,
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
      type: "object" as const,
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
      type: "object" as const,
      properties: {
        id: {
          type: "string",
          description: "ID de la tarea",
        },
        completada: {
          type: "boolean",
          description: "true para marcar como completada, false para incompleta",
        },
      },
      required: ["id", "completada"],
    },
  },
  {
    name: "contar_tareas",
    description: "Cuenta el total de tareas, opcionalmente filtradas",
    inputSchema: {
      type: "object" as const,
      properties: {
        completada: {
          type: "boolean",
          description: "Contar solo tareas completadas o no completadas",
        },
      },
    },
  },
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
  try {
    const { name, arguments: args } = request.params;

    switch (name) {
      case "listar_tareas":
        return await handleListarTareas(args);
      case "crear_tarea":
        return await handleCrearTarea(args);
      case "obtener_tarea":
        return await handleObtenerTarea(args);
      case "actualizar_tarea":
        return await handleActualizarTarea(args);
      case "eliminar_tarea":
        return await handleEliminarTarea(args);
      case "marcar_completada":
        return await handleMarcarCompletada(args);
      case "contar_tareas":
        return await handleContarTareas(args);
      default:
        return { isError: true, content: [{ type: "text", text: `Herramienta desconocida: ${name}` }] };
    }
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        },
      ],
    };
  }
});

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

  const tareasFormateadas = tareas.map((t) => ({
    ...t,
    _id: t._id?.toString(),
  }));

  return {
    content: [{ type: "text", text: JSON.stringify(tareasFormateadas, null, 2) }],
  };
}

async function handleCrearTarea(args: any) {
  if (!args.titulo) {
    return { isError: true, content: [{ type: "text", text: "El título es requerido" }] };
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
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            _id: result.insertedId.toString(),
            ...tarea,
          },
          null,
          2
        ),
      },
    ],
  };
}

async function handleObtenerTarea(args: any) {
  if (!args.id) {
    return { isError: true, content: [{ type: "text", text: "El ID es requerido" }] };
  }

  const collection = await getTareasCollection();

  try {
    const tarea = await collection.findOne({
      _id: new ObjectId(args.id),
    });

    if (!tarea) {
      return {
        isError: true,
        content: [{ type: "text", text: `Tarea no encontrada: ${args.id}` }],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { ...tarea, _id: tarea._id?.toString() },
            null,
            2
          ),
        },
      ],
    };
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `ID inválido: ${args.id}`,
        },
      ],
    };
  }
}

async function handleActualizarTarea(args: any) {
  if (!args.id) {
    return { isError: true, content: [{ type: "text", text: "El ID es requerido" }] };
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
      return {
        isError: true,
        content: [{ type: "text", text: `Tarea no encontrada: ${args.id}` }],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { ...result, _id: result._id?.toString() },
            null,
            2
          ),
        },
      ],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: "text", text: `ID inválido: ${args.id}` }],
    };
  }
}

async function handleEliminarTarea(args: any) {
  if (!args.id) {
    return { isError: true, content: [{ type: "text", text: "El ID es requerido" }] };
  }

  const collection = await getTareasCollection();

  try {
    const result = await collection.deleteOne({
      _id: new ObjectId(args.id),
    });

    if (result.deletedCount === 0) {
      return {
        isError: true,
        content: [{ type: "text", text: `Tarea no encontrada: ${args.id}` }],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: `Tarea eliminada exitosamente: ${args.id}`,
        },
      ],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: "text", text: `ID inválido: ${args.id}` }],
    };
  }
}

async function handleMarcarCompletada(args: any) {
  if (!args.id) {
    return { isError: true, content: [{ type: "text", text: "El ID es requerido" }] };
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
      return {
        isError: true,
        content: [{ type: "text", text: `Tarea no encontrada: ${args.id}` }],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { ...result, _id: result._id?.toString() },
            null,
            2
          ),
        },
      ],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: "text", text: `ID inválido: ${args.id}` }],
    };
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
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            total: count,
            filtro: Object.keys(filter).length > 0 ? filter : null,
          },
          null,
          2
        ),
      },
    ],
  };
}

async function main() {
  // Iniciar servidor HTTP
  startHttpServer();

  // Iniciar servidor stdio
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[lista-tareas-webmcp] Stdio server started");

  process.on("SIGINT", async () => {
    await closeDatabase();
    process.exit(0);
  });
}

main().catch(console.error);
