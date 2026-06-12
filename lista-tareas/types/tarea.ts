import { ObjectId } from "mongodb";

export interface Tarea {
  _id?: ObjectId | string;
  titulo: string;
  descripcion: string;
  completada: boolean;
  prioridad: "baja" | "media" | "alta";
  fechaVencimiento?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TareaResponse extends Omit<Tarea, "_id"> {
  _id: string;
}

export interface CreateTareaInput {
  titulo: string;
  descripcion?: string;
  prioridad?: "baja" | "media" | "alta";
  fechaVencimiento?: string;
}

export interface UpdateTareaInput {
  titulo?: string;
  descripcion?: string;
  completada?: boolean;
  prioridad?: "baja" | "media" | "alta";
  fechaVencimiento?: string;
}
