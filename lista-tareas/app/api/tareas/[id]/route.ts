import { NextRequest, NextResponse } from "next/server";
import { getTareasCollection } from "@/lib/db/mongodb";
import { UpdateTareaInput, TareaResponse } from "@/types/tarea";
import { ObjectId } from "mongodb";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const collection = await getTareasCollection();
    const tarea = await collection.findOne({ _id: new ObjectId(id) });

    if (!tarea) {
      return NextResponse.json(
        { error: "Tarea no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...tarea,
      _id: tarea._id.toString(),
    } as TareaResponse);
  } catch (error) {
    console.error("Error fetching tarea:", error);
    return NextResponse.json(
      { error: "Error al obtener tarea" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    let body: UpdateTareaInput;
    try {
      body = await request.json();
    } catch (err) {
      console.error("Error parsing JSON:", err);
      return NextResponse.json(
        { error: "JSON inválido" },
        { status: 400 }
      );
    }

    if (body.titulo !== undefined && !body.titulo.trim()) {
      return NextResponse.json(
        { error: "El título no puede estar vacío" },
        { status: 400 }
      );
    }

    const collection = await getTareasCollection();
    const updateData: any = {};

    if (body.titulo !== undefined) updateData.titulo = body.titulo.trim();
    if (body.descripcion !== undefined) updateData.descripcion = body.descripcion.trim();
    if (body.completada !== undefined) updateData.completada = body.completada;
    if (body.prioridad !== undefined) updateData.prioridad = body.prioridad;
    if (body.fechaVencimiento !== undefined) {
      updateData.fechaVencimiento = body.fechaVencimiento ? new Date(body.fechaVencimiento) : null;
    }

    updateData.updatedAt = new Date();

    // Usar updateOne seguido de findOne para mayor compatibilidad
    const updateResult = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (updateResult.matchedCount === 0) {
      console.error(`Tarea no encontrada con ID: ${id}`);
      return NextResponse.json(
        { error: "Tarea no encontrada" },
        { status: 404 }
      );
    }

    // Obtener la tarea actualizada
    const tarea = await collection.findOne({ _id: new ObjectId(id) });

    if (!tarea) {
      return NextResponse.json(
        { error: "Error al recuperar tarea actualizada" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ...tarea,
      _id: tarea._id.toString(),
    } as TareaResponse);
  } catch (error) {
    console.error("Error updating tarea:", error);
    return NextResponse.json(
      { error: "Error al actualizar tarea" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const collection = await getTareasCollection();
    const resultado = await collection.deleteOne({ _id: new ObjectId(id) });

    if (resultado.deletedCount === 0) {
      return NextResponse.json(
        { error: "Tarea no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting tarea:", error);
    return NextResponse.json(
      { error: "Error al eliminar tarea" },
      { status: 500 }
    );
  }
}
