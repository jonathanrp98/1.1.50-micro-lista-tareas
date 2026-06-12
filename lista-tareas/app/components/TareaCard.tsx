"use client";

import { TareaResponse } from "@/types/tarea";

interface TareaCardProps {
  tarea: TareaResponse;
  onEdit: (tarea: TareaResponse) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string, completada: boolean) => void;
}

const getPriorityColor = (prioridad: string) => {
  switch (prioridad) {
    case "alta":
      return "bg-red-100 border-red-300 text-red-900";
    case "media":
      return "bg-yellow-100 border-yellow-300 text-yellow-900";
    case "baja":
      return "bg-green-100 border-green-300 text-green-900";
    default:
      return "bg-gray-100 border-gray-300 text-gray-900";
  }
};

export function TareaCard({ tarea, onEdit, onDelete, onToggle }: TareaCardProps) {
  return (
    <div
      className={`bg-white rounded-lg shadow hover:shadow-md transition border-l-4 ${
        tarea.completada ? "border-l-gray-400 opacity-75" : "border-l-blue-500"
      }`}
    >
      <div className="p-5 space-y-3">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={tarea.completada}
            onChange={(e) => onToggle(tarea._id, e.target.checked)}
            className="mt-1 w-5 h-5 cursor-pointer rounded"
          />
          <div className="flex-1 min-w-0">
            <h3
              className={`text-lg font-semibold ${
                tarea.completada
                  ? "line-through text-gray-500"
                  : "text-gray-800"
              }`}
            >
              {tarea.titulo}
            </h3>
            {tarea.descripcion && (
              <p className="text-gray-600 text-sm mt-1">{tarea.descripcion}</p>
            )}
            <div className="flex gap-2 mt-2">
              <span
                className={`text-xs px-2 py-1 rounded border ${getPriorityColor(
                  tarea.prioridad
                )}`}
              >
                {tarea.prioridad}
              </span>
              {tarea.fechaVencimiento && (
                <span className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-700">
                  {new Date(tarea.fechaVencimiento).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-2 border-t">
          <button
            onClick={() => onEdit(tarea)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition text-sm"
          >
            Editar
          </button>
          <button
            onClick={() => onDelete(tarea._id)}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded transition text-sm"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
