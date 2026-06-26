import { useState, useCallback, useEffect } from "react";
import { CreateTareaInput, UpdateTareaInput, TareaResponse } from "@/types/tarea";

export function useTareas() {
  const [tareas, setTareas] = useState<TareaResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTareas = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/tareas");
      if (!res.ok) throw new Error("Error al obtener tareas");
      const data = await res.json();
      setTareas(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      setError(message);
      console.error("Error fetching tareas:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTarea = useCallback(async (input: CreateTareaInput) => {
    try {
      setError(null);
      const res = await fetch("/api/tareas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error("Error al crear tarea");
      const tarea = await res.json();
      setTareas((prev) => [tarea, ...prev]);
      return tarea;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      setError(message);
      throw err;
    }
  }, []);

  const updateTarea = useCallback(async (id: string, input: UpdateTareaInput) => {
    try {
      setError(null);
      const res = await fetch(`/api/tareas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error("Error al actualizar tarea");
      const tarea = await res.json();
      setTareas((prev) =>
        prev.map((t) => (t._id === id ? tarea : t))
      );
      return tarea;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      setError(message);
      throw err;
    }
  }, []);

  const deleteTarea = useCallback(async (id: string) => {
    try {
      setError(null);
      const res = await fetch(`/api/tareas/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar tarea");
      setTareas((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      setError(message);
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchTareas();
  }, [fetchTareas]);

  // Refrescar cuando una herramienta WebMCP (instrumentation-client.ts) crea,
  // edita o borra una tarea fuera de React, para no tener que recargar a mano.
  useEffect(() => {
    const onChanged = () => fetchTareas();
    window.addEventListener("tareas:changed", onChanged);
    return () => window.removeEventListener("tareas:changed", onChanged);
  }, [fetchTareas]);

  return {
    tareas,
    loading,
    error,
    createTarea,
    updateTarea,
    deleteTarea,
    refetch: fetchTareas,
  };
}
