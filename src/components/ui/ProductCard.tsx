"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { formatCurrency, pixDiscount } from "@/lib/utils";
import { CATEGORY_LABEL } from "@/lib/constants";

type Variant = {
  id: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  stock: number;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  images: string;
  bestSeller: boolean;
  variants: Variant[];
};

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const images: string[] = JSON.parse(product.images);
  const image = images[0] ?? "/placeholder.png";

  const sizes = Array.from(new Set(product.variants.map((v) => v.size)));

  function handleAdd() {
    const size = selectedSize ?? sizes[0];
    const variant = product.variants.find((v) => v.size === size);
    if (!variant || variant.stock <= 0) {
      toast.error("Produto sem estoque disponível");
      return;
    }
    addItem(
      {
        variantId: variant.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        color: variant.color,
        size: variant.size,
        sku: variant.sku,
        price: variant.price,
        image,
      },
      1
    );
    toast.success("Adicionado ao carrinho");
  }

  const minPrice = Math.min(...product.variants.map((v) => v.price));

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-lg">
      <Link href={`/produtos/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-slate-100">
        {product.bestSeller && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">
            Mais Vendido
          </span>
        )}
        <Image
          src={image}
          alt={product.name}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, 25vw"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {CATEGORY_LABEL[product.category]}
        </span>
        <Link href={`/produtos/${product.slug}`} className="line-clamp-2 text-sm font-semibold text-brand hover:underline">
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-black text-brand">{formatCurrency(minPrice)}</span>
        </div>
        <span className="text-xs font-semibold text-emerald-600">
          {formatCurrency(pixDiscount(minPrice))} no PIX
        </span>

        <div className="mt-1 flex flex-wrap gap-1.5">
          {sizes.map((s) => {
            const variant = product.variants.find((v) => v.size === s);
            const out = !variant || variant.stock <= 0;
            return (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                disabled={out}
                className={`rounded-md border px-2 py-1 text-xs font-semibold transition ${
                  out
                    ? "cursor-not-allowed border-slate-200 text-slate-300 line-through"
                    : selectedSize === s
                      ? "border-brand bg-brand text-white"
                      : "border-slate-300 text-brand hover:border-brand"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleAdd}
          className="mt-auto flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-black"
        >
          <ShoppingBag className="h-4 w-4" />
          Adicionar
        </button>
      </div>
    </div>
  );
}
