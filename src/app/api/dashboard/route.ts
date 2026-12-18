import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, guardAdmin, handleApiError } from "@/lib/api";

export async function GET(req: NextRequest) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const paidOrders = await prisma.order.findMany({
      where: {
        status: { in: ["PAGO", "SEPARANDO", "ENVIADO", "ENTREGUE"] },
      },
      include: { items: true },
    });

    const monthOrders = paidOrders.filter((o) => o.createdAt >= startOfMonth);
    const todayOrders = paidOrders.filter((o) => o.createdAt >= startOfDay);

    const revenueMonth = monthOrders.reduce((s, o) => s + o.total, 0);
    const revenueToday = todayOrders.reduce((s, o) => s + o.total, 0);

    // CMV = soma do custo das mercadorias vendidas no mês
    const variantsInMonth = monthOrders.flatMap((o) => o.items);
    const variantIds = [...new Set(variantsInMonth.map((i) => i.variantId))];
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
    });
    const costMap = new Map(variants.map((v) => [v.id, v.costPrice]));
    const cmvMonth = variantsInMonth.reduce(
      (s, i) => s + (costMap.get(i.variantId) ?? 0) * i.quantity,
      0
    );

    const pendingShipping = await prisma.order.count({
      where: { status: "PAGO" },
    });

    const lowStock = await prisma.productVariant.count({
      where: { stock: { lt: 5 } },
    });

    // Gráfico mensal de faturamento vs CMV (últimos 6 meses)
    const monthly: {
      month: string;
      revenue: number;
      cmv: number;
    }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const label = d.toLocaleDateString("pt-BR", { month: "short" });

      const monthPaid = paidOrders.filter(
        (o) => o.createdAt >= d && o.createdAt < next
      );
      const rev = monthPaid.reduce((s, o) => s + o.total, 0);
      const items = monthPaid.flatMap((o) => o.items);
      const ids = [...new Set(items.map((i) => i.variantId))];
      const vs = await prisma.productVariant.findMany({ where: { id: { in: ids } } });
      const cm = new Map(vs.map((v) => [v.id, v.costPrice]));
      const c = items.reduce((s, i) => s + (cm.get(i.variantId) ?? 0) * i.quantity, 0);

      monthly.push({ month: label, revenue: Math.round(rev * 100) / 100, cmv: Math.round(c * 100) / 100 });
    }

    const recentOrders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { items: { include: { product: true } } },
    });

    const recentActivities = await prisma.activity.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    });

    return apiSuccess({
      kpis: {
        revenueMonth,
        revenueToday,
        netProfit: revenueMonth - cmvMonth,
        pendingShipping,
        lowStock,
        cmvMonth,
      },
      monthly,
      recentOrders,
      recentActivities,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
