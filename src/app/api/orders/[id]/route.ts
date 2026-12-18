import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { orderStatusSchema } from "@/lib/validators";
import { apiError, apiSuccess, handleApiError, guardAdmin } from "@/lib/api";
import { updateOrderStatus } from "@/services/orderService";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { items: { include: { product: true, variant: true } } },
    });
    if (!order) return apiError("Pedido não encontrado", 404);
    return apiSuccess({ order });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await req.json();
    const parsed = orderStatusSchema.safeParse(body);
    if (!parsed.success) return apiError("Dados inválidos", 422);

    const order = await updateOrderStatus(
      params.id,
      parsed.data.status,
      parsed.data.trackingCode
    );
    return apiSuccess({ order });
  } catch (error) {
    return handleApiError(error);
  }
}
