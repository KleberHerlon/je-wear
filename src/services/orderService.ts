import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";
import type { z } from "zod";
import type { checkoutSchema } from "@/lib/validators";

type CheckoutInput = z.infer<typeof checkoutSchema>;

export async function createOrder(data: CheckoutInput) {
  // Resolve variantes e valida estoque disponível
  const variantIds = data.items.map((i) => i.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: true },
  });

  const variantMap = new Map(variants.map((v) => [v.id, v]));

  for (const item of data.items) {
    const variant = variantMap.get(item.variantId);
    if (!variant) {
      throw new Error(`Variação não encontrada: ${item.variantId}`);
    }
    if (!variant.product.active) {
      throw new Error(`Produto indisponível: ${variant.product.name}`);
    }
    if (variant.stock < item.quantity) {
      throw new Error(
        `Estoque insuficiente para ${variant.product.name} (${variant.size})`
      );
    }
  }

  // Calcula totais no servidor (nunca confiar no cliente)
  const items = data.items.map((item) => {
    const variant = variantMap.get(item.variantId)!;
    const unitPrice = variant.price;
    return {
      variantId: variant.id,
      productId: variant.productId,
      quantity: item.quantity,
      unitPrice,
      total: unitPrice * item.quantity,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.total, 0);
  const total = subtotal + data.shipping - data.discount;

  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      status: "AGUARDANDO_PAGAMENTO",
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      cep: data.cep,
      address: data.address,
      number: data.number,
      complement: data.complement ?? null,
      neighborhood: data.neighborhood,
      city: data.city,
      state: data.state.toUpperCase(),
      shipping: data.shipping,
      discount: data.discount,
      subtotal,
      total,
      paymentMethod: data.paymentMethod,
      items: { create: items },
    },
    include: { items: true },
  });

  await prisma.activity.create({
    data: {
      action: "ORDER_CREATED",
      detail: `Pedido ${order.orderNumber} criado (${data.paymentMethod})`,
    },
  });

  return order;
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: string,
  trackingCode?: string | null
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) throw new Error("Pedido não encontrado");

  const previousStatus = order.status;

  // Baixa de estoque ao confirmar pagamento
  if (newStatus === "PAGO" && previousStatus !== "PAGO" && previousStatus !== "CANCELADO") {
    for (const item of order.items) {
      await prisma.$transaction([
        prisma.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        }),
        prisma.stockMovement.create({
          data: {
            variantId: item.variantId,
            type: "OUT",
            quantity: item.quantity,
            reason: `Venda pedido ${order.orderNumber}`,
          },
        }),
      ]);
    }

    // Lançamento de entrada financeira automático
    await prisma.financialTransaction.create({
      data: {
        type: "INCOME",
        category: "VENDA",
        description: `Venda ${order.orderNumber}`,
        amount: order.total,
        dueDate: new Date(),
        paid: true,
        orderId: order.id,
      },
    });

    await prisma.order.update({
      where: { id: orderId },
      data: { paidAt: new Date() },
    });
  }

  // Estorno de estoque ao cancelar pedido que já estava pago
  if (
    newStatus === "CANCELADO" &&
    (previousStatus === "PAGO" ||
      previousStatus === "SEPARANDO" ||
      previousStatus === "ENVIADO")
  ) {
    for (const item of order.items) {
      await prisma.$transaction([
        prisma.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        }),
        prisma.stockMovement.create({
          data: {
            variantId: item.variantId,
            type: "IN",
            quantity: item.quantity,
            reason: `Estorno pedido ${order.orderNumber}`,
          },
        }),
      ]);
    }
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: {
      status: newStatus,
      trackingCode: trackingCode ?? undefined,
    },
  });

  await prisma.activity.create({
    data: {
      action: "ORDER_STATUS_CHANGED",
      detail: `Pedido ${order.orderNumber}: ${previousStatus} → ${newStatus}`,
    },
  });

  return updated;
}
