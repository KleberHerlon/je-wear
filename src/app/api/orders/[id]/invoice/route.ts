import { NextRequest } from "next/server";
import { apiError, apiSuccess, guardAdmin } from "@/lib/api";
import { generateInvoice } from "@/services/fiscalService";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const invoice = await generateInvoice(params.id);
    if (!invoice) return apiError("Não foi possível gerar o espelho de NF-e", 404);
    return apiSuccess({ invoice });
  } catch (error) {
    return apiError(
      error instanceof Error ? error.message : "Erro ao gerar espelho",
      500
    );
  }
}
