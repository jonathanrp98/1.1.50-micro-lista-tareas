"use client";

import { useEffect, useState } from "react";

interface Tarea {
  _id: string;
  titulo: string;
  descripcion: string;
  completada: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function Home() {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitulo, setEditTitulo] = useState("");
  const [editDescripcion, setEditDescripcion] = useState("");

  useEffect(() => {
    fetchTareas();
  }, []);

  const fetchTareas = async () => {
    try {
      const res = await fetch("/api/tareas");
      if (res.ok) {
        const data = await res.json();
        setTareas(data);
      }
    } catch (error) {
      console.error("Error al obtener tareas:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) return;

    try {
      const res = await fetch("/api/tareas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titulo, descripcion }),
      });

      if (res.ok) {
        const nuevaTarea = await res.json();
        setTareas([...tareas, nuevaTarea]);
        setTitulo("");
        setDescripcion("");
      }
    } catch (error) {
      console.error("Error al crear tarea:", error);
    }
  };

  const toggleCompletada = async (id: string, completada: boolean) => {
    try {
      const res = await fetch(`/api/tareas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completada: !completada }),
      });

      if (res.ok) {
        setTareas(
          tareas.map((t) =>
            t._id === id ? { ...t, completada: !completada } : t
          )
        );
      }
    } catch (error) {
      console.error("Error al actualizar tarea:", error);
    }
  };

  const handleEdit = (tarea: Tarea) => {
    setEditingId(tarea._id);
    setEditTitulo(tarea.titulo);
    setEditDescripcion(tarea.descripcion);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editTitulo.trim()) return;

    try {
      const res = await fetch(`/api/tareas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: editTitulo,
          descripcion: editDescripcion,
        }),
      });

      if (res.ok) {
        setTareas(
          tareas.map((t) =>
            t._id === id
              ? { ...t, titulo: editTitulo, descripcion: editDescripcion }
              : t
          )
        );
        setEditingId(null);
        setEditTitulo("");
        setEditDescripcion("");
      }
    } catch (error) {
      console.error("Error al editar tarea:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/tareas/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setTareas(tareas.filter((t) => t._id !== id));
      }
    } catch (error) {
      console.error("Error al eliminar tarea:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-2xl font-semibold text-gray-700">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          Mi Lista de Tareas
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow-lg p-6 mb-8"
        >
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Título
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="¿Qué necesitas hacer?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción (opcional)
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
              placeholder="Agrega más detalles..."
              rows={3}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
          >
            Agregar Tarea
          </button>
        </form>

        <div className="space-y-4">
          {tareas.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg">No hay tareas aún. ¡Crea una!</p>
            </div>
          ) : (
            tareas.map((tarea) => (
              <div
                key={tarea._id}
                className="bg-white rounded-lg shadow p-5 hover:shadow-md transition"
              >
                {editingId === tarea._id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editTitulo}
                      onChange={(e) => setEditTitulo(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    />
                    <textarea
                      value={editDescripcion}
                      onChange={(e) => setEditDescripcion(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveEdit(tarea._id)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition"
                      >
                        Guardar
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-medium py-2 px-4 rounded-lg transition"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={tarea.completada}
                        onChange={() =>
                          toggleCompletada(tarea._id, tarea.completada)
                        }
                        className="mt-1 w-5 h-5 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <h3
                          className={`text-lg font-semibold ${
                            tarea.completada
                              ? "line-through text-gray-400"
                              : "text-gray-800"
                          }`}
                        >
                          {tarea.titulo}
                        </h3>
                        {tarea.descripcion && (
                          <p className="text-gray-600 text-sm mt-1">
                            {tarea.descripcion}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleEdit(tarea)}
                        className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-2 px-4 rounded-lg transition text-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(tarea._id)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition text-sm"
                      >
                        Eliminar
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
