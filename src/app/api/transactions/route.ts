import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { transactionSchema } from "@/lib/validators";
import { apiError, apiSuccess, handleApiError, guardAdmin } from "@/lib/api";

export async function GET(req: NextRequest) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const category = searchParams.get("category");

    const where: Record<string, unknown> = {};
    if (type && type !== "all") where.type = type;
    if (category && category !== "all") where.category = category;

    const transactions = await prisma.financialTransaction.findMany({
      where,
      orderBy: { dueDate: "desc" },
    });

    return apiSuccess({ transactions });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await req.json();
    const parsed = transactionSchema.safeParse(body);
    if (!parsed.success) return apiError("Dados inválidos", 422);

    const transaction = await prisma.financialTransaction.create({
      data: {
        ...parsed.data,
        dueDate: new Date(parsed.data.dueDate),
      },
    });

    await prisma.activity.create({
      data: {
        action: "TRANSACTION_CREATED",
        detail: `${transaction.type === "INCOME" ? "Entrada" : "Saída"} de R$ ${transaction.amount} — ${transaction.description}`,
      },
    });

    return apiSuccess({ transaction }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
