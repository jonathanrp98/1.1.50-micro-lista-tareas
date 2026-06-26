import { NextResponse } from "next/server";
import { TOOL_DEFINITIONS } from "@/lib/webmcp/tools";

// Lista las herramientas WebMCP disponibles para el inspector.
// Equivale al antiguo GET http://localhost:3001/tools, ahora en el mismo origen.
export async function GET() {
  return NextResponse.json({ tools: TOOL_DEFINITIONS });
}
