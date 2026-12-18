"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { Logo } from "@/components/ui/Logo";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CATEGORIES } from "@/lib/constants";

const MARQUEE_ITEMS = [
  "FRETE GRÁTIS EM COMPRAS ACIMA DE R$ 199",
  "ATÉ 6X SEM JUROS",
  "5% OFF NO PIX",
];

export function Header() {
  const { count, openCart } = useCart();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/produtos?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
      setMobileOpen(false);
    }
  }

  const navLinks = [
    ...CATEGORIES.map((c) => ({ href: `/produtos?category=${c.value}`, label: c.label })),
    { href: "/produtos?sort=newest", label: "Lançamentos" },
  ];

  return (
    <header className="sticky top-0 z-40">
      <div className="overflow-hidden bg-brand text-white">
        <div className="flex w-max animate-marquee whitespace-nowrap py-1.5 text-xs font-semibold tracking-wide">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
            (item, i) => (
              <span key={i} className="mx-6">
                {item} <span className="ml-6 text-emerald-400">•</span>
              </span>
            )
          )}
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white">
        <div className="container-site flex h-16 items-center gap-4">
          <button
            className="lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Abrir menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Logo />

          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-semibold text-brand transition hover:text-emerald-600"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <form onSubmit={submitSearch} className="ml-auto hidden flex-1 max-w-xs md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar produtos..."
                className="w-full rounded-lg border border-slate-200 bg-brand-lighter py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
              />
            </div>
          </form>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Link
              href="/login"
              className="rounded-lg p-2 text-brand transition hover:bg-brand-lighter"
              aria-label="Perfil"
            >
              <User className="h-5 w-5" />
            </Link>
            <button
              onClick={openCart}
              className="relative rounded-lg p-2 text-brand transition hover:bg-brand-lighter"
              aria-label="Carrinho"
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-500 px-1 text-xs font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white lg:hidden">
            <form onSubmit={submitSearch} className="container-site py-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar produtos..."
                  className="w-full rounded-lg border border-slate-200 bg-brand-lighter py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
                />
              </div>
            </form>
            <nav className="container-site flex flex-col pb-4">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-slate-100 py-3 text-sm font-semibold text-brand"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>

      <CartDrawer />
    </header>
  );
}
