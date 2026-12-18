import Link from "next/link";
import { ArrowRight, RotateCcw, ShieldCheck, Truck, Headphones } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ui/ProductCard";
import { CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

const BENEFITS = [
  { icon: Truck, title: "Frete Grátis", desc: "Acima de R$ 199" },
  { icon: RotateCcw, title: "Troca Fácil", desc: "Em até 30 dias" },
  { icon: ShieldCheck, title: "Compra Segura", desc: "Ambiente protegido" },
  { icon: Headphones, title: "Suporte Rápido", desc: "Atendimento ágil" },
];

const CATEGORY_IMAGES: Record<string, string> = {
  CAMISETA: "https://placehold.co/600x600/0F172A/FFFFFF?text=CAMISETAS",
  CALCA: "https://placehold.co/600x600/1E293B/FFFFFF?text=CAL%C3%87AS",
  TENIS: "https://placehold.co/600x600/000000/FFFFFF?text=T%C3%8ANIS",
  OCULOS: "https://placehold.co/600x600/064E3B/FFFFFF?text=%C3%93CULOS",
};

export default async function HomePage() {
  const bestSellers = await prisma.product.findMany({
    where: { active: true, bestSeller: true },
    include: { variants: { orderBy: { size: "asc" } } },
    take: 8,
  });

  const featured = await prisma.product.findMany({
    where: { active: true, featured: true },
    include: { variants: true },
    take: 4,
  });

  const products = bestSellers.length > 0 ? bestSellers : featured;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand text-white">
        <div className="absolute inset-0 bg-gradient-to-r from-brand via-brand/95 to-brand/70" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: "url(https://placehold.co/1600x800/0F172A/0F172A?text=JE+WEAR)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="container-site relative flex min-h-[520px] flex-col justify-center py-16">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest">
            Nova coleção 2026
          </span>
          <h1 className="max-w-2xl text-5xl font-black leading-tight tracking-tight sm:text-6xl">
            ESSENCIAIS <span className="text-emerald-400">URBANOS</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-slate-300">
            Camisetas, calças, tênis e óculos que vestem a sua atitude. Qualidade
            premium com identidade streetwear.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/produtos" className="btn-emerald">
              VER COLEÇÃO <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/produtos?sort=newest"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              Lançamentos
            </Link>
          </div>
        </div>
      </section>

      {/* Categorias rápidas */}
      <section className="container-site -mt-8 relative z-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.value}
              href={`/produtos?category=${c.value}`}
              className="group relative aspect-square overflow-hidden rounded-2xl shadow-lg"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={CATEGORY_IMAGES[c.value]}
                alt={c.label}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute bottom-4 left-4 text-lg font-bold text-white">
                {c.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Mais vendidos */}
      <section className="container-site py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-brand">Mais Vendidos</h2>
            <p className="mt-1 text-slate-500">Os favoritos da galera JE WEAR.</p>
          </div>
          <Link
            href="/produtos"
            className="hidden items-center gap-1 text-sm font-semibold text-brand hover:text-emerald-600 sm:flex"
          >
            Ver todos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p as never} />
          ))}
        </div>
      </section>

      {/* Banner de conversão */}
      <section className="container-site py-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-brand px-8 py-12 text-center text-white sm:flex-row sm:text-left">
          <div>
            <h2 className="text-2xl font-black sm:text-3xl">5% OFF no PIX</h2>
            <p className="mt-1 text-slate-300">
              Pagou, enviou. Aproveite o desconto e o frete grátis acima de R$ 199.
            </p>
          </div>
          <Link href="/produtos" className="btn-emerald shrink-0">
            Aproveitar agora
          </Link>
        </div>
      </section>

      {/* Benefícios */}
      <section className="container-site pb-16 pt-8">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <b.icon className="h-8 w-8 text-emerald-500" />
              <h3 className="font-bold text-brand">{b.title}</h3>
              <p className="text-sm text-slate-500">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
