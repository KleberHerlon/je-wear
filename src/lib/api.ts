import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdmin } from "@/lib/auth";

export function apiError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function handleZodError(error: ZodError) {
  const message = error.issues
    .map((i) => i.message)
    .slice(0, 3)
    .join("; ");
  return apiError(message, 422);
}

export async function guardAdmin() {
  try {
    return { session: await requireAdmin() };
  } catch {
    return { error: apiError("Não autorizado", 401) };
  }
}

export async function handleApiError(error: unknown) {
  if (error instanceof ZodError) return handleZodError(error);
  if (error instanceof Error) return apiError(error.message, 400);
  return apiError("Erro interno do servidor", 500);
}
