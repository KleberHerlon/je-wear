"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatCurrency } from "@/lib/utils";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal } = useCart();
  const router = useRouter();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50" onClick={closeCart} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-brand">
            <ShoppingBag className="h-5 w-5" />
            Seu Carrinho
          </h2>
          <button onClick={closeCart} aria-label="Fechar carrinho" className="rounded-lg p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <ShoppingBag className="h-12 w-12 text-slate-300" />
            <p className="font-semibold text-brand">Seu carrinho está vazio</p>
            <p className="text-sm text-slate-500">Adicione produtos para começar a comprar.</p>
            <button onClick={closeCart} className="btn-primary mt-2">
              Continuar comprando
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5">
              {items.map((item) => (
                <div key={item.variantId} className="mb-4 flex gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <Link
                        href={`/produtos/${item.slug}`}
                        onClick={closeCart}
                        className="line-clamp-2 text-sm font-semibold text-brand hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button onClick={() => removeItem(item.variantId)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="text-xs text-slate-500">
                      {item.color} • Tam. {item.size}
                    </span>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="grid h-7 w-7 place-items-center rounded-md border border-slate-200 hover:bg-slate-50"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="grid h-7 w-7 place-items-center rounded-md border border-slate-200 hover:bg-slate-50"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-bold text-brand">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 p-5">
              <div className="mb-1 flex justify-between text-sm text-slate-500">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="mb-4 flex justify-between text-sm font-semibold text-emerald-600">
                <span>Frete</span>
                <span>{subtotal >= 199 ? "Grátis" : "Calculado no checkout"}</span>
              </div>
              <button
                onClick={() => {
                  closeCart();
                  router.push("/checkout");
                }}
                className="btn-emerald w-full"
              >
                Finalizar Compra
              </button>
              <button onClick={closeCart} className="btn-outline mt-2 w-full">
                Continuar comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
