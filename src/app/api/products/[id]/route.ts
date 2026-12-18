import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validators";
import { apiError, apiSuccess, handleApiError, guardAdmin } from "@/lib/api";
import { slugify } from "@/lib/utils";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const product = await prisma.product.findFirst({
      where: { OR: [{ id: params.id }, { slug: params.id }] },
      include: { variants: { orderBy: { size: "asc" } } },
    });
    if (!product) return apiError("Produto não encontrado", 404);
    return apiSuccess({ product });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues.map((i) => i.message).join("; "),
        422
      );
    }
    const data = parsed.data;

    // Remove variantes que não vieram no payload (deletadas no form)
    const incomingIds = data.variants
      .map((v) => v.id)
      .filter((id): id is string => Boolean(id));

    const product = await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({
        where: { id: params.id },
        include: { variants: true },
      });
      if (!existing) throw new Error("Produto não encontrado");

      await tx.productVariant.deleteMany({
        where: { productId: params.id, id: { notIn: incomingIds } },
      });

      const updated = await tx.product.update({
        where: { id: params.id },
        data: {
          name: data.name,
          slug: slugify(data.slug),
          description: data.description,
          category: data.category,
          price: data.variants[0].price,
          costPrice: data.variants[0].costPrice,
          images: JSON.stringify(data.images),
          featured: data.featured,
          bestSeller: data.bestSeller,
          active: data.active,
          ncm: data.ncm ?? null,
          cest: data.cest ?? null,
          origin: data.origin ?? null,
          unit: data.unit ?? "UN",
        },
        include: { variants: true },
      });

      for (const v of data.variants) {
        if (v.id) {
          await tx.productVariant.update({
            where: { id: v.id },
            data: {
              sku: v.sku,
              color: v.color,
              size: v.size,
              price: v.price,
              costPrice: v.costPrice,
              stock: v.stock,
              minStock: v.minStock,
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: params.id,
              sku: v.sku,
              color: v.color,
              size: v.size,
              price: v.price,
              costPrice: v.costPrice,
              stock: v.stock,
              minStock: v.minStock,
            },
          });
        }
      }

      return tx.product.findUnique({
        where: { id: params.id },
        include: { variants: true },
      });
    });

    return apiSuccess({ product });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await guardAdmin();
  if (guard.error) return guard.error;

  try {
    await prisma.product.delete({ where: { id: params.id } });
    return apiSuccess({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
