import { NextRequest, NextResponse } from "next/server";
import { getTasksCollection } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const collection = await getTasksCollection();
    const tareas = await collection.find({}).toArray();
    return NextResponse.json(tareas);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener tareas" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { titulo, descripcion } = body;

    if (!titulo) {
      return NextResponse.json(
        { error: "El título es requerido" },
        { status: 400 }
      );
    }

    const collection = await getTasksCollection();
    const tarea = {
      titulo,
      descripcion: descripcion || "",
      completada: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const resultado = await collection.insertOne(tarea);

    return NextResponse.json(
      { ...tarea, _id: resultado.insertedId },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear tarea" },
      { status: 500 }
    );
  }
}
