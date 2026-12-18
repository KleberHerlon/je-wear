import { prisma } from "@/lib/prisma";
import { ProductList } from "@/components/admin/ProductList";

export const dynamic = "force-dynamic";

export default async function AdminProdutosPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { variants: { orderBy: { size: "asc" } } },
  });

  return <ProductList products={products as never} />;
}
