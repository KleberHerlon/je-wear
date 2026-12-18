import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { stockMovementSchema } from "@/lib/validators";
import { apiError, apiSuccess, handleApiError, guardAdmin } from "@/lib/api";

export async function GET(req: NextRequest) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const { searchParams } = new URL(req.url);
    const variantId = searchParams.get("variantId");

    const movements = await prisma.stockMovement.findMany({
      where: variantId ? { variantId } : {},
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { variant: { include: { product: true } } },
    });

    return apiSuccess({ movements });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await req.json();
    const parsed = stockMovementSchema.safeParse(body);
    if (!parsed.success) return apiError("Dados inválidos", 422);

    const { variantId, type, quantity, reason } = parsed.data;
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });
    if (!variant) return apiError("Variação não encontrada", 404);

    const delta =
      type === "IN" ? quantity : type === "OUT" ? -quantity : quantity;

    if (type === "ADJUST") {
      // Ajuste define o novo saldo absoluto
      await prisma.$transaction([
        prisma.productVariant.update({
          where: { id: variantId },
          data: { stock: quantity },
        }),
        prisma.stockMovement.create({
          data: {
            variantId,
            type,
            quantity: quantity - variant.stock,
            reason,
          },
        }),
      ]);
    } else {
      const newStock = variant.stock + delta;
      if (newStock < 0) return apiError("Estoque insuficiente para esta saída", 400);
      await prisma.$transaction([
        prisma.productVariant.update({
          where: { id: variantId },
          data: { stock: newStock },
        }),
        prisma.stockMovement.create({
          data: { variantId, type, quantity, reason },
        }),
      ]);
    }

    await prisma.activity.create({
      data: {
        action: "STOCK_MOVEMENT",
        detail: `${type} ${quantity} un. — ${variant.product.name} (${variant.size}) — ${reason}`,
      },
    });

    return apiSuccess({ ok: true }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
