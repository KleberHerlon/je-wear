import Link from "next/link";
import { CreditCard, Instagram, Facebook, Twitter } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { CATEGORIES } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-16 bg-brand text-slate-300">
      <div className="container-site grid gap-10 py-14 md:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-slate-400">
            Essenciais urbanos para o seu dia a dia. Camisetas, calças, tênis e
            óculos com atitude streetwear.
          </p>
          <div className="mt-4 flex gap-3">
            {[Instagram, Facebook, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 transition hover:bg-emerald-500"
                aria-label="Rede social"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">Categorias</h3>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.value}>
                <Link href={`/produtos?category=${c.value}`} className="hover:text-white">
                  {c.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/produtos?sort=newest" className="hover:text-white">
                Lançamentos
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">Institucional</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white">Sobre a JE WEAR</a></li>
            <li><a href="#" className="hover:text-white">Trocas e Devoluções</a></li>
            <li><a href="#" className="hover:text-white">Política de Privacidade</a></li>
            <li><a href="#" className="hover:text-white">Termos de Uso</a></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">Atendimento</h3>
          <ul className="space-y-2 text-sm">
            <li>contato@jewear.com.br</li>
            <li>Seg. a Sex. das 9h às 18h</li>
          </ul>
          <div className="mt-4 flex gap-2">
            {["VISA", "MASTER", "PIX"].map((p) => (
              <span
                key={p}
                className="flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white"
              >
                <CreditCard className="h-3 w-3" /> {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} JE WEAR — Fundada por Josafá Esdras. Todos os direitos reservados.
      </div>
    </footer>
  );
}
