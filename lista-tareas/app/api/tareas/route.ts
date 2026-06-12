import { NextRequest, NextResponse } from "next/server";
import { getTareasCollection } from "@/lib/db/mongodb";
import { CreateTareaInput, TareaResponse } from "@/types/tarea";

export async function GET(request: NextRequest) {
  try {
    const collection = await getTareasCollection();
    const tareas = await collection
      .find({})
      .sort({ prioridad: -1, createdAt: -1 })
      .toArray();

    const response: TareaResponse[] = tareas.map((tarea) => ({
      ...tarea,
      _id: tarea._id.toString(),
    }));

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching tareas:", error);
    return NextResponse.json(
      { error: "Error al obtener tareas" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateTareaInput = await request.json();

    if (!body.titulo?.trim()) {
      return NextResponse.json(
        { error: "El título es requerido" },
        { status: 400 }
      );
    }

    const collection = await getTareasCollection();
    const tarea = {
      titulo: body.titulo.trim(),
      descripcion: body.descripcion?.trim() || "",
      prioridad: body.prioridad || "media",
      completada: false,
      fechaVencimiento: body.fechaVencimiento ? new Date(body.fechaVencimiento) : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const resultado = await collection.insertOne(tarea);

    return NextResponse.json(
      {
        ...tarea,
        _id: resultado.insertedId.toString(),
      } as TareaResponse,
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating tarea:", error);
    return NextResponse.json(
      { error: "Error al crear tarea" },
      { status: 500 }
    );
  }
}
