"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, PackagePlus, Trash2, X } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { CATEGORY_LABEL } from "@/lib/constants";

type Variant = {
  id: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  costPrice: number;
  stock: number;
  minStock: number;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  active: boolean;
  variants: Variant[];
};

type StockState = {
  variantId: string;
  sku: string;
  name: string;
  type: "IN" | "OUT" | "ADJUST";
  quantity: number;
  reason: string;
};

export function ProductList({ products }: { products: Product[] }) {
  const router = useRouter();
  const [modal, setModal] = useState<StockState | null>(null);

  function openModal(variant: Variant, productName: string) {
    setModal({
      variantId: variant.id,
      sku: variant.sku,
      name: `${productName} (${variant.color} / ${variant.size})`,
      type: "IN",
      quantity: 1,
      reason: "Compra de fornecedor",
    });
  }

  async function submitMovement() {
    if (!modal) return;
    const res = await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantId: modal.variantId,
        type: modal.type,
        quantity: modal.quantity,
        reason: modal.reason,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Erro ao movimentar estoque");
      return;
    }
    toast.success("Estoque atualizado!");
    setModal(null);
    router.refresh();
  }

  async function deleteProduct(id: string, name: string) {
    if (!confirm(`Excluir o produto "${name}"?`)) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Produto excluído");
      router.refresh();
    } else {
      toast.error("Erro ao excluir produto");
    }
  }

  const stockAlert = (v: Variant) =>
    v.stock <= 0 ? "Zerado" : v.stock < v.minStock ? "Baixo" : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-brand">Produtos & Estoque</h1>
          <p className="text-sm text-slate-500">Gerencie produtos, variações/SKUs e estoque.</p>
        </div>
        <Link href="/admin/produtos/novo" className="btn-primary">
          <PackagePlus className="h-4 w-4" /> Novo Produto
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-400">
                <th className="p-4">Produto</th>
                <th className="p-4">Categoria</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Variação</th>
                <th className="p-4">Preço</th>
                <th className="p-4">Custo</th>
                <th className="p-4">Estoque</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) =>
                p.variants.map((v) => {
                  const alert = stockAlert(v);
                  return (
                    <tr key={v.id} className="border-b border-slate-100 last:border-0">
                      <td className="p-4">
                        <Link href={`/admin/produtos/${p.id}`} className="font-semibold text-brand hover:underline">
                          {p.name}
                        </Link>
                        {!p.active && (
                          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">Inativo</span>
                        )}
                      </td>
                      <td className="p-4 text-slate-500">{CATEGORY_LABEL[p.category]}</td>
                      <td className="p-4 font-mono text-xs text-slate-500">{v.sku}</td>
                      <td className="p-4 text-slate-500">
                        {v.color} / {v.size}
                      </td>
                      <td className="p-4 font-semibold">{formatCurrency(v.price)}</td>
                      <td className="p-4 text-slate-500">{formatCurrency(v.costPrice)}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-lg px-2 py-1 text-xs font-bold ${
                              alert === "Zerado"
                                ? "bg-rose-100 text-rose-700"
                                : alert === "Baixo"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {v.stock}
                          </span>
                          {alert && <span className="text-xs font-semibold text-rose-600">{alert}</span>}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openModal(v, p.name)}
                            className="rounded-lg border border-slate-200 p-2 text-brand transition hover:bg-slate-50"
                            title="Movimentar estoque"
                          >
                            <PackagePlus className="h-4 w-4" />
                          </button>
                          <Link
                            href={`/admin/produtos/${p.id}`}
                            className="rounded-lg border border-slate-200 p-2 text-brand transition hover:bg-slate-50"
                            title="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => deleteProduct(p.id, p.name)}
                            className="rounded-lg border border-slate-200 p-2 text-rose-500 transition hover:bg-rose-50"
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-brand">Movimentação de Estoque</h2>
              <button onClick={() => setModal(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-4 text-sm text-slate-500">
              {modal.name} — <span className="font-mono">{modal.sku}</span>
            </p>

            <div className="space-y-4">
              <div>
                <label className="label">Tipo de movimentação</label>
                <select
                  className="input"
                  value={modal.type}
                  onChange={(e) => setModal({ ...modal, type: e.target.value as StockState["type"] })}
                >
                  <option value="IN">Entrada (compra/devolução)</option>
                  <option value="OUT">Saída (perda/quebra)</option>
                  <option value="ADJUST">Ajuste (definir saldo)</option>
                </select>
              </div>
              <div>
                <label className="label">Quantidade</label>
                <input
                  type="number"
                  min={1}
                  className="input"
                  value={modal.quantity}
                  onChange={(e) => setModal({ ...modal, quantity: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="label">Motivo</label>
                <input
                  className="input"
                  value={modal.reason}
                  onChange={(e) => setModal({ ...modal, reason: e.target.value })}
                />
              </div>
              <button onClick={submitMovement} className="btn-primary w-full">
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
