"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, Minus, Plus, ShoppingBag, Star, Truck, Zap } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatCurrency, pixDiscount, calcParcels } from "@/lib/utils";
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
  description: string;
  category: string;
  price: number;
  images: string;
  bestSeller: boolean;
  variants: Variant[];
};

export function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();

  const images: string[] = JSON.parse(product.images);
  const [activeImage, setActiveImage] = useState(images[0]);
  const [color, setColor] = useState(product.variants[0]?.color ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [cep, setCep] = useState("");
  const [shipping, setShipping] = useState<{ shipping: number; freeShipping: boolean; deliveryDays: string } | null>(null);

  const colors = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.color))),
    [product.variants]
  );

  const sizesForColor = useMemo(
    () => product.variants.filter((v) => v.color === color),
    [product.variants, color]
  );

  const selectedVariant = useMemo(() => {
    if (!size) return null;
    return product.variants.find((v) => v.color === color && v.size === size) ?? null;
  }, [product.variants, color, size]);

  const price = selectedVariant?.price ?? product.price;
  const parcels = calcParcels(price);
  const inStock = selectedVariant ? selectedVariant.stock >= quantity : false;

  function buildCartItem() {
    if (!selectedVariant) return null;
    return {
      variantId: selectedVariant.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      color: selectedVariant.color,
      size: selectedVariant.size,
      sku: selectedVariant.sku,
      price: selectedVariant.price,
      image: images[0],
    };
  }

  function handleAdd() {
    if (!selectedVariant) {
      toast.error("Selecione um tamanho");
      return;
    }
    if (!inStock) {
      toast.error("Estoque insuficiente");
      return;
    }
    addItem(buildCartItem()!, quantity);
    toast.success("Adicionado ao carrinho");
  }

  function handleBuyNow() {
    if (!selectedVariant) {
      toast.error("Selecione um tamanho");
      return;
    }
    if (!inStock) {
      toast.error("Estoque insuficiente");
      return;
    }
    addItem(buildCartItem()!, quantity);
    router.push("/checkout");
  }

  async function calcShipping() {
    if (cep.replace(/\D/g, "").length !== 8) {
      toast.error("Digite um CEP válido");
      return;
    }
    const res = await fetch(`/api/shipping?cep=${cep}&subtotal=${price * quantity}`);
    const data = await res.json();
    setShipping(data);
  }

  return (
    <div className="container-site py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Galeria */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
            <Image src={activeImage} alt={product.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
            {product.bestSeller && (
              <span className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">
                Mais Vendido
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {images.map((img) => (
                <button
                  key={img}
                  onClick={() => setActiveImage(img)}
                  className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                    activeImage === img ? "border-brand" : "border-transparent"
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações */}
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {CATEGORY_LABEL[product.category]}
          </span>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-brand">{product.name}</h1>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-sm text-slate-500">4.9 (128 avaliações)</span>
          </div>

          <div className="mt-5">
            <span className="text-3xl font-black text-brand">{formatCurrency(price)}</span>
            <div className="mt-2 flex flex-col gap-1 text-sm">
              <span className="font-semibold text-emerald-600">
                <Zap className="mr-1 inline h-4 w-4" />
                {formatCurrency(pixDiscount(price))} no PIX (5% OFF)
              </span>
              <span className="text-slate-500">
                ou até {parcels.parcela}x de {formatCurrency(parcels.valor)} sem juros
              </span>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">{product.description}</p>

          {/* Cor */}
          <div className="mt-6">
            <span className="mb-2 block text-sm font-semibold text-brand">Cor: <span className="font-normal text-slate-500">{color}</span></span>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setColor(c);
                    setSize(null);
                  }}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    color === c ? "border-brand bg-brand text-white" : "border-slate-300 hover:border-brand"
                  }`}
                >
                  {c}
                  {color === c && <Check className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </div>

          {/* Tamanho */}
          <div className="mt-5">
            <span className="mb-2 block text-sm font-semibold text-brand">Tamanho</span>
            <div className="flex flex-wrap gap-2">
              {sizesForColor.map((v) => {
                const out = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    onClick={() => setSize(v.size)}
                    disabled={out}
                    className={`rounded-md border px-4 py-2 text-sm font-semibold transition ${
                      out
                        ? "cursor-not-allowed border-slate-200 text-slate-300 line-through"
                        : size === v.size
                          ? "border-brand bg-brand text-white"
                          : "border-slate-300 hover:border-brand"
                    }`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
            {selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock < 5 && (
              <p className="mt-2 text-xs font-semibold text-amber-600">
                Apenas {selectedVariant.stock} unidade(s) em estoque
              </p>
            )}
          </div>

          {/* Quantidade + CTAs */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-3 rounded-lg border border-slate-300 px-2 py-2">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-5 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)}>
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className="text-sm text-slate-500">SKU: {selectedVariant?.sku ?? "—"}</span>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button onClick={handleBuyNow} className="btn-emerald flex-1">
              COMPRAR AGORA
            </button>
            <button onClick={handleAdd} className="btn-primary flex-1">
              <ShoppingBag className="h-4 w-4" /> Adicionar ao Carrinho
            </button>
          </div>

          {/* Frete */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2 font-semibold text-brand">
              <Truck className="h-5 w-5 text-emerald-500" /> Calcular frete
            </div>
            <div className="flex gap-2">
              <input
                value={cep}
                onChange={(e) => setCep(e.target.value.replace(/\D/g, "").slice(0, 8))}
                placeholder="00000-000"
                className="input flex-1"
              />
              <button onClick={calcShipping} className="btn-primary shrink-0">
                Calcular
              </button>
            </div>
            {shipping && (
              <p className="mt-3 text-sm font-semibold text-emerald-600">
                {shipping.freeShipping
                  ? "Frete grátis! 🎉"
                  : `Frete: ${formatCurrency(shipping.shipping)}`}{" "}
                <span className="font-normal text-slate-500">• {shipping.deliveryDays}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
