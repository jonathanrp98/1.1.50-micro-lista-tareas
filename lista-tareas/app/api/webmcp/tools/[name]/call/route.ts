import { NextRequest, NextResponse } from "next/server";
import { callTool, ToolError } from "@/lib/webmcp/tools";

// Ejecuta una herramienta WebMCP por su nombre.
// Equivale al antiguo POST http://localhost:3001/tools/:name/call, ahora en el
// mismo origen que la app (sin CORS ni contenido mixto en producción HTTPS).
export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ name: string }> }
) {
  const { name } = await ctx.params;

  let args: Record<string, unknown>;
  try {
    args = (await request.json()) ?? {};
  } catch {
    args = {};
  }

  try {
    const result = await callTool(name, args);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ToolError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Error desconocido";
    console.error(`Error ejecutando tool ${name}:`, error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
