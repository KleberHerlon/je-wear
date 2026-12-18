"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CATEGORIES, SIZES_BY_CATEGORY } from "@/lib/constants";
import { slugify } from "@/lib/utils";

type VariantInput = {
  id?: string;
  sku: string;
  color: string;
  size: string;
  price: number;
  costPrice: number;
  stock: number;
  minStock: number;
};

type ProductInput = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  images: string;
  featured: boolean;
  bestSeller: boolean;
  active: boolean;
  ncm: string;
  cest: string;
  origin: string;
  unit: string;
  variants: VariantInput[];
};

function emptyVariant(): VariantInput {
  return { sku: "", color: "", size: "", price: 0, costPrice: 0, stock: 0, minStock: 5 };
}

export function ProductForm({ initial }: { initial?: ProductInput }) {
  const router = useRouter();
  const isEdit = Boolean(initial);

  const [form, setForm] = useState<ProductInput>(
    initial ?? {
      id: "",
      name: "",
      slug: "",
      description: "",
      category: "CAMISETA",
      images: "",
      featured: false,
      bestSeller: false,
      active: true,
      ncm: "",
      cest: "",
      origin: "0",
      unit: "UN",
      variants: [emptyVariant()],
    }
  );

  function update(key: keyof ProductInput, value: unknown) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function updateVariant(index: number, key: keyof VariantInput, value: unknown) {
    setForm((f) => ({
      ...f,
      variants: f.variants.map((v, i) => (i === index ? { ...v, [key]: value } : v)),
    }));
  }

  function addVariant() {
    setForm((f) => ({ ...f, variants: [...f.variants, emptyVariant()] }));
  }

  function removeVariant(index: number) {
    setForm((f) => ({ ...f, variants: f.variants.filter((_, i) => i !== index) }));
  }

  function handleNameChange(name: string) {
    setForm((f) => ({ ...f, name, slug: f.slug ? f.slug : slugify(name) }));
  }

  function fillSizes() {
    const sizes = SIZES_BY_CATEGORY[form.category] ?? [];
    const color = form.variants[0]?.color || "";
    setForm((f) => ({
      ...f,
      variants: sizes.map((s) => {
        const existing = f.variants.find((v) => v.size === s);
        return existing ?? { ...emptyVariant(), color, size: s };
      }),
    }));
  }

  async function handleSubmit() {
    const images = form.images
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!form.name || !form.slug || !form.description || images.length === 0) {
      toast.error("Preencha nome, slug, descrição e ao menos 1 imagem");
      return;
    }

    const payload = {
      name: form.name,
      slug: form.slug,
      description: form.description,
      category: form.category,
      images,
      featured: form.featured,
      bestSeller: form.bestSeller,
      active: form.active,
      ncm: form.ncm || null,
      cest: form.cest || null,
      origin: form.origin || null,
      unit: form.unit || "UN",
      variants: form.variants.filter((v) => v.sku && v.color && v.size),
    };

    const url = isEdit ? `/api/products/${form.id}` : "/api/products";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Erro ao salvar produto");
      return;
    }
    toast.success(isEdit ? "Produto atualizado!" : "Produto criado!");
    router.push("/admin/produtos");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/produtos" className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-brand">{isEdit ? "Editar Produto" : "Novo Produto"}</h1>
          <p className="text-sm text-slate-500">Preencha as informações do produto e suas variações/SKUs.</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-sm font-bold text-brand">Informações básicas</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Nome do produto</label>
                <input className="input" value={form.name} onChange={(e) => handleNameChange(e.target.value)} />
              </div>
              <div>
                <label className="label">Slug (URL)</label>
                <input className="input" value={form.slug} onChange={(e) => update("slug", e.target.value)} />
              </div>
              <div>
                <label className="label">Descrição</label>
                <textarea className="input min-h-28" value={form.description} onChange={(e) => update("description", e.target.value)} />
              </div>
              <div>
                <label className="label">Categoria</label>
                <select className="input" value={form.category} onChange={(e) => update("category", e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Imagens (uma URL por linha)</label>
                <textarea
                  className="input min-h-24 font-mono text-xs"
                  value={form.images}
                  onChange={(e) => update("images", e.target.value)}
                  placeholder="https://exemplo.com/imagem1.jpg"
                />
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.featured} onChange={(e) => update("featured", e.target.checked)} className="h-4 w-4" />
                  Destaque
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.bestSeller} onChange={(e) => update("bestSeller", e.target.checked)} className="h-4 w-4" />
                  Mais vendido
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.active} onChange={(e) => update("active", e.target.checked)} className="h-4 w-4" />
                  Ativo
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-sm font-bold text-brand">Campos fiscais</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">NCM</label>
                <input className="input" value={form.ncm} onChange={(e) => update("ncm", e.target.value)} />
              </div>
              <div>
                <label className="label">CEST</label>
                <input className="input" value={form.cest} onChange={(e) => update("cest", e.target.value)} />
              </div>
              <div>
                <label className="label">Origem</label>
                <select className="input" value={form.origin} onChange={(e) => update("origin", e.target.value)}>
                  {["0", "1", "2", "3", "4", "5", "6", "7", "8"].map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Unidade comercial</label>
                <input className="input" value={form.unit} onChange={(e) => update("unit", e.target.value)} />
              </div>
            </div>
          </section>
        </div>

        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-brand">Variações / SKUs</h2>
            <div className="flex gap-2">
              <button onClick={fillSizes} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">
                Preencher tamanhos
              </button>
              <button onClick={addVariant} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">
                <Plus className="mr-1 inline h-3 w-3" /> Adicionar
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {form.variants.map((v, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label text-xs">SKU</label>
                    <input className="input" value={v.sku} onChange={(e) => updateVariant(i, "sku", e.target.value)} />
                  </div>
                  <div>
                    <label className="label text-xs">Cor</label>
                    <input className="input" value={v.color} onChange={(e) => updateVariant(i, "color", e.target.value)} />
                  </div>
                  <div>
                    <label className="label text-xs">Tamanho</label>
                    <input className="input" value={v.size} onChange={(e) => updateVariant(i, "size", e.target.value)} />
                  </div>
                  <div>
                    <label className="label text-xs">Estoque mínimo</label>
                    <input type="number" className="input" value={v.minStock} onChange={(e) => updateVariant(i, "minStock", Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="label text-xs">Preço de venda</label>
                    <input type="number" step="0.01" className="input" value={v.price} onChange={(e) => updateVariant(i, "price", Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="label text-xs">Preço de custo</label>
                    <input type="number" step="0.01" className="input" value={v.costPrice} onChange={(e) => updateVariant(i, "costPrice", Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="label text-xs">Estoque atual</label>
                    <input type="number" className="input" value={v.stock} onChange={(e) => updateVariant(i, "stock", Number(e.target.value))} />
                  </div>
                  <div className="flex items-end">
                    <button onClick={() => removeVariant(i)} className="w-full rounded-lg border border-rose-200 p-2.5 text-rose-500 hover:bg-rose-50">
                      <Trash2 className="mx-auto h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button onClick={handleSubmit} className="btn-primary mt-6 w-full">
            {isEdit ? "Salvar alterações" : "Criar produto"}
          </button>
        </section>
      </div>
    </div>
  );
}
