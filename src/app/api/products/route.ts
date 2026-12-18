import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validators";
import { apiError, apiSuccess, handleApiError, guardAdmin } from "@/lib/api";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const size = searchParams.get("size");
    const color = searchParams.get("color");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") ?? "relevance";
    const search = searchParams.get("search");

    const where: Record<string, unknown> = { active: true };

    if (category && category !== "all") where.category = category;
    if (search) where.name = { contains: search };

    if (minPrice || maxPrice) {
      where.price = {
        ...(minPrice ? { gte: Number(minPrice) } : {}),
        ...(maxPrice ? { lte: Number(maxPrice) } : {}),
      };
    }

    const variantFilter: Record<string, unknown> = {};
    if (size) variantFilter.size = size;
    if (color) variantFilter.color = color;
    if (Object.keys(variantFilter).length > 0) {
      where.variants = { some: variantFilter };
    }

    const orderBy: Record<string, string> =
      sort === "price-asc"
        ? { price: "asc" }
        : sort === "price-desc"
          ? { price: "desc" }
          : sort === "newest"
            ? { createdAt: "desc" }
            : { bestSeller: "desc" };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: { variants: { orderBy: { size: "asc" } } },
    });

    return apiSuccess({ products });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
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
    const basePrice = data.variants[0].price;
    const baseCost = data.variants[0].costPrice;

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: slugify(data.slug),
        description: data.description,
        category: data.category,
        price: basePrice,
        costPrice: baseCost,
        images: JSON.stringify(data.images),
        featured: data.featured,
        bestSeller: data.bestSeller,
        active: data.active,
        ncm: data.ncm ?? null,
        cest: data.cest ?? null,
        origin: data.origin ?? null,
        unit: data.unit ?? "UN",
        variants: {
          create: data.variants.map((v) => ({
            sku: v.sku,
            color: v.color,
            size: v.size,
            price: v.price,
            costPrice: v.costPrice,
            stock: v.stock,
            minStock: v.minStock,
          })),
        },
      },
      include: { variants: true },
    });

    return apiSuccess({ product }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
