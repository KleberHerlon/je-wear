import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, handleApiError, guardAdmin } from "@/lib/api";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await req.json();
    const { paid } = body;
    if (typeof paid !== "boolean") return apiError("Dados inválidos", 422);

    const transaction = await prisma.financialTransaction.update({
      where: { id: params.id },
      data: { paid },
    });
    return apiSuccess({ transaction });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    await prisma.financialTransaction.delete({ where: { id: params.id } });
    return apiSuccess({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
