import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductFilters } from "@/components/store/ProductFilters";
import { CATEGORY_LABEL } from "@/lib/constants";

export const dynamic = "force-dynamic";

type SearchParams = {
  category?: string;
  size?: string;
  color?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  search?: string;
};

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const where: Record<string, unknown> = { active: true };

  if (searchParams.category && searchParams.category !== "all") {
    where.category = searchParams.category;
  }
  if (searchParams.search) {
    where.name = { contains: searchParams.search };
  }
  if (searchParams.minPrice || searchParams.maxPrice) {
    where.price = {
      ...(searchParams.minPrice ? { gte: Number(searchParams.minPrice) } : {}),
      ...(searchParams.maxPrice ? { lte: Number(searchParams.maxPrice) } : {}),
    };
  }
  const variantFilter: Record<string, unknown> = {};
  if (searchParams.size) variantFilter.size = searchParams.size;
  if (searchParams.color) variantFilter.color = searchParams.color;
  if (Object.keys(variantFilter).length) {
    where.variants = { some: variantFilter };
  }

  const orderBy: Record<string, string> =
    searchParams.sort === "price-asc"
      ? { price: "asc" }
      : searchParams.sort === "price-desc"
        ? { price: "desc" }
        : searchParams.sort === "newest"
          ? { createdAt: "desc" }
          : { bestSeller: "desc" };

  const products = await prisma.product.findMany({
    where,
    orderBy,
    include: { variants: { orderBy: { size: "asc" } } },
  });

  const allProducts = await prisma.product.findMany({
    where: { active: true },
    include: { variants: true },
  });
  const sizes = Array.from(
    new Set(allProducts.flatMap((p) => p.variants.map((v) => v.size)))
  ).sort();
  const colors = Array.from(
    new Set(allProducts.flatMap((p) => p.variants.map((v) => v.color)))
  ).sort();

  const title = searchParams.search
    ? `Resultados para "${searchParams.search}"`
    : searchParams.category && searchParams.category !== "all"
      ? CATEGORY_LABEL[searchParams.category]
      : "Todos os Produtos";

  return (
    <div className="container-site py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-black tracking-tight text-brand">{title}</h1>
        <p className="mt-1 text-slate-500">{products.length} produto(s) encontrado(s)</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-2xl border border-slate-200 bg-white p-5">
          <Suspense fallback={<div className="text-sm text-slate-400">Carregando filtros...</div>}>
            <ProductFilters sizes={sizes} colors={colors} />
          </Suspense>
        </aside>

        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-20 text-center">
            <p className="font-semibold text-brand">Nenhum produto encontrado</p>
            <p className="text-sm text-slate-500">Tente ajustar os filtros de busca.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p as never} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
