import { NextRequest } from "next/server";
import { fiscalConfigSchema } from "@/lib/validators";
import { apiError, apiSuccess, handleApiError, guardAdmin } from "@/lib/api";
import { getFiscalConfig, upsertFiscalConfig } from "@/services/fiscalService";

export async function GET() {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const config = await getFiscalConfig();
    return apiSuccess({ config });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req: NextRequest) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await req.json();
    const parsed = fiscalConfigSchema.safeParse(body);
    if (!parsed.success) return apiError("Dados inválidos", 422);

    const config = await upsertFiscalConfig({
      companyName: parsed.data.companyName,
      cnpj: parsed.data.cnpj,
      ie: parsed.data.ie ?? null,
      taxRegime: parsed.data.taxRegime ?? null,
      cfop: parsed.data.cfop ?? null,
      address: parsed.data.address ?? null,
      city: parsed.data.city ?? null,
      state: parsed.data.state ?? null,
    });
    return apiSuccess({ config });
  } catch (error) {
    return handleApiError(error);
  }
}
