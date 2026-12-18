"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";

type Props = {
  sizes: string[];
  colors: string[];
};

export function ProductFilters({ sizes, colors }: Props) {
  const router = useRouter();
  const params = useSearchParams();

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value === "" || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    router.push(`/produtos?${next.toString()}`);
  }

  const activeCategory = params.get("category") ?? "all";
  const activeSize = params.get("size") ?? "";
  const activeColor = params.get("color") ?? "";
  const activeSort = params.get("sort") ?? "relevance";
  const minPrice = params.get("minPrice") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";

  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-sm font-bold text-brand">Categorias</h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setParam("category", "all")}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              activeCategory === "all"
                ? "border-brand bg-brand text-white"
                : "border-slate-300 text-brand hover:border-brand"
            }`}
          >
            Todas
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setParam("category", c.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                activeCategory === c.value
                  ? "border-brand bg-brand text-white"
                  : "border-slate-300 text-brand hover:border-brand"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-bold text-brand">Tamanho</h3>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              onClick={() => setParam("size", activeSize === s ? "" : s)}
              className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                activeSize === s
                  ? "border-brand bg-brand text-white"
                  : "border-slate-300 text-brand hover:border-brand"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-bold text-brand">Cor</h3>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setParam("color", activeColor === c ? "" : c)}
              className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                activeColor === c
                  ? "border-brand bg-brand text-white"
                  : "border-slate-300 text-brand hover:border-brand"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-bold text-brand">Faixa de preço</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={minPrice}
            onBlur={(e) => setParam("minPrice", e.target.value)}
            className="input w-24"
          />
          <span className="text-slate-400">—</span>
          <input
            type="number"
            placeholder="Max"
            defaultValue={maxPrice}
            onBlur={(e) => setParam("maxPrice", e.target.value)}
            className="input w-24"
          />
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-bold text-brand">Ordenar</h3>
        <select
          value={activeSort}
          onChange={(e) => setParam("sort", e.target.value)}
          className="input"
        >
          <option value="relevance">Relevância</option>
          <option value="price-asc">Menor preço</option>
          <option value="price-desc">Maior preço</option>
          <option value="newest">Lançamentos</option>
        </select>
      </div>
    </div>
  );
}
