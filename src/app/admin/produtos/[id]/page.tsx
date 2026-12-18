import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditarProdutoPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { variants: true },
  });
  if (!product) notFound();

  const initial = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category,
    images: (JSON.parse(product.images) as string[]).join("\n"),
    featured: product.featured,
    bestSeller: product.bestSeller,
    active: product.active,
    ncm: product.ncm ?? "",
    cest: product.cest ?? "",
    origin: product.origin ?? "0",
    unit: product.unit ?? "UN",
    variants: product.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      color: v.color,
      size: v.size,
      price: v.price,
      costPrice: v.costPrice,
      stock: v.stock,
      minStock: v.minStock,
    })),
  };

  return <ProductForm initial={initial} />;
}
