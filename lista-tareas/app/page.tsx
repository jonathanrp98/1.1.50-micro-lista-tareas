"use client";

import { useState } from "react";
import { useTareas } from "./hooks/useTareas";
import { TareaCard } from "./components/TareaCard";
import { TareaForm } from "./components/TareaForm";
import { TareaResponse, CreateTareaInput } from "@/types/tarea";

export default function Home() {
  const { tareas, loading, error, createTarea, updateTarea, deleteTarea } = useTareas();
  const [editingTarea, setEditingTarea] = useState<TareaResponse | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filterPrioridad, setFilterPrioridad] = useState<string>("todas");

  const handleSubmit = async (input: CreateTareaInput) => {
    setIsSubmitting(true);
    try {
      if (editingTarea) {
        await updateTarea(editingTarea._id, input);
        setEditingTarea(null);
      } else {
        await createTarea(input);
      }
      setShowForm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (tarea: TareaResponse) => {
    setEditingTarea(tarea);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingTarea(null);
    setShowForm(false);
  };

  const handleToggle = async (id: string, completada: boolean) => {
    try {
      await updateTarea(id, { completada });
    } catch (error) {
      console.error("Error toggling tarea:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta tarea?")) {
      try {
        await deleteTarea(id);
      } catch (error) {
        console.error("Error deleting tarea:", error);
      }
    }
  };

  const filteredTareas = tareas.filter((tarea) => {
    if (filterPrioridad === "todas") return true;
    return tarea.prioridad === filterPrioridad;
  });

  const completadas = tareas.filter((t) => t.completada).length;
  const pendientes = tareas.filter((t) => !t.completada).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-2xl font-semibold text-gray-700">Cargando tareas...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-800 mb-2">
            📋 Mi Lista de Tareas
          </h1>
          <p className="text-gray-600">
            {completadas} completadas • {pendientes} pendientes • {tareas.length} total
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{tareas.length}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{completadas}</div>
            <div className="text-sm text-gray-600">Completadas</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{pendientes}</div>
            <div className="text-sm text-gray-600">Pendientes</div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Form Section */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                {editingTarea ? "Editar Tarea" : "Nueva Tarea"}
              </h2>
              <button
                onClick={handleCancel}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ✕
              </button>
            </div>
            <TareaForm
              onSubmit={handleSubmit}
              tarea={editingTarea}
              isLoading={isSubmitting}
            />
          </div>
        )}

        {/* Add Button */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition mb-8"
          >
            ➕ Agregar Nueva Tarea
          </button>
        )}

        {/* Filter */}
        {tareas.length > 0 && (
          <div className="mb-6 flex gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700 self-center">Filtrar:</span>
            {["todas", "baja", "media", "alta"].map((prioridad) => (
              <button
                key={prioridad}
                onClick={() => setFilterPrioridad(prioridad)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  filterPrioridad === prioridad
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 border border-gray-300 hover:border-blue-500"
                }`}
              >
                {prioridad.charAt(0).toUpperCase() + prioridad.slice(1)}
              </button>
            ))}
          </div>
        )}

        {/* Tasks List */}
        <div className="space-y-4">
          {filteredTareas.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <p className="text-lg text-gray-500">
                {tareas.length === 0
                  ? "No hay tareas aún. ¡Crea una!"
                  : "No hay tareas con este filtro"}
              </p>
            </div>
          ) : (
            filteredTareas.map((tarea) => (
              <TareaCard
                key={tarea._id}
                tarea={tarea}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggle={handleToggle}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
