"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, CreditCard, QrCode, ShieldCheck, Truck, Barcode } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatCurrency } from "@/lib/utils";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CARD" | "BOLETO">("PIX");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    cep: "",
    address: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
  });

  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });

  const discount = paymentMethod === "PIX" ? Math.round(subtotal * 0.05 * 100) / 100 : 0;
  const shipping = subtotal >= 199 ? 0 : 19.9;
  const total = subtotal - discount + shipping;

  const pixCode = useMemo(
    () => `00020126580014BR.GOV.BCB.PIX0136je-wear-pagamento-${Date.now()}5204000053039865802BR5913JE WEAR LTDA6009SAO PAULO6304ABCD`,
    []
  );

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit() {
    if (items.length === 0) {
      toast.error("Seu carrinho está vazio");
      return;
    }
    const required = ["customerName", "customerEmail", "customerPhone", "cep", "address", "number", "neighborhood", "city", "state"];
    for (const key of required) {
      if (!form[key as keyof typeof form].trim()) {
        toast.error("Preencha todos os campos de entrega");
        return;
      }
    }
    if (paymentMethod === "CARD") {
      if (!card.number || !card.name || !card.expiry || !card.cvv) {
        toast.error("Preencha os dados do cartão");
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          ...form,
          state: form.state.toUpperCase(),
          shipping,
          discount,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao finalizar pedido");

      clearCart();
      router.push(`/checkout/sucesso/${data.order.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao finalizar pedido");
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-site flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-2xl font-black text-brand">Seu carrinho está vazio</h1>
        <p className="text-slate-500">Adicione produtos antes de finalizar a compra.</p>
        <Link href="/produtos" className="btn-primary mt-2">
          Ver produtos
        </Link>
      </div>
    );
  }

  return (
    <div className="container-site py-10">
      <h1 className="mb-6 text-3xl font-black tracking-tight text-brand">Finalizar Compra</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        {/* Formulários */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-brand">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-sm text-white">1</span>
              Dados do Cliente
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Nome completo</label>
                <input className="input" value={form.customerName} onChange={(e) => update("customerName", e.target.value)} placeholder="Seu nome" />
              </div>
              <div>
                <label className="label">E-mail</label>
                <input className="input" type="email" value={form.customerEmail} onChange={(e) => update("customerEmail", e.target.value)} placeholder="email@exemplo.com" />
              </div>
              <div>
                <label className="label">Telefone</label>
                <input className="input" value={form.customerPhone} onChange={(e) => update("customerPhone", e.target.value)} placeholder="(11) 99999-9999" />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-brand">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-sm text-white">2</span>
              Entrega
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">CEP</label>
                <input className="input" value={form.cep} onChange={(e) => update("cep", e.target.value.replace(/\D/g, "").slice(0, 8))} placeholder="00000-000" />
              </div>
              <div>
                <label className="label">Cidade</label>
                <input className="input" value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="Cidade" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Endereço</label>
                <input className="input" value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="Rua, avenida..." />
              </div>
              <div>
                <label className="label">Número</label>
                <input className="input" value={form.number} onChange={(e) => update("number", e.target.value)} placeholder="123" />
              </div>
              <div>
                <label className="label">Complemento</label>
                <input className="input" value={form.complement} onChange={(e) => update("complement", e.target.value)} placeholder="Apto, bloco (opcional)" />
              </div>
              <div>
                <label className="label">Bairro</label>
                <input className="input" value={form.neighborhood} onChange={(e) => update("neighborhood", e.target.value)} placeholder="Bairro" />
              </div>
              <div>
                <label className="label">UF</label>
                <input className="input" value={form.state} onChange={(e) => update("state", e.target.value.toUpperCase().slice(0, 2))} placeholder="SP" />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-brand">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-sm text-white">3</span>
              Pagamento
            </h2>

            <div className="mb-5 grid grid-cols-3 gap-3">
              <button
                onClick={() => setPaymentMethod("PIX")}
                className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
                  paymentMethod === "PIX" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <QrCode className="h-6 w-6 text-emerald-600" />
                <span className="text-sm font-bold text-brand">PIX</span>
                <span className="text-xs font-semibold text-emerald-600">5% OFF</span>
              </button>
              <button
                onClick={() => setPaymentMethod("CARD")}
                className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
                  paymentMethod === "CARD" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <CreditCard className="h-6 w-6 text-brand" />
                <span className="text-sm font-bold text-brand">Cartão</span>
                <span className="text-xs text-slate-500">até 6x</span>
              </button>
              <button
                onClick={() => setPaymentMethod("BOLETO")}
                className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
                  paymentMethod === "BOLETO" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Barcode className="h-6 w-6 text-brand" />
                <span className="text-sm font-bold text-brand">Boleto</span>
                <span className="text-xs text-slate-500">à vista</span>
              </button>
            </div>

            {paymentMethod === "PIX" && (
              <div className="rounded-xl bg-emerald-50 p-5 text-center">
                <div className="mx-auto w-fit overflow-hidden rounded-xl bg-white p-3 shadow">
                  <Image
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(pixCode)}`}
                    width={180}
                    height={180}
                    alt="QR Code PIX"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-brand">Escaneie o QR Code ou copie o código</p>
                <div className="mx-auto mt-2 flex max-w-sm items-center gap-2">
                  <input readOnly value={pixCode} className="input flex-1 truncate bg-white text-xs" />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(pixCode);
                      toast.success("Código PIX copiado!");
                    }}
                    className="btn-primary shrink-0 p-2"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {paymentMethod === "CARD" && (
              <div className="grid gap-4">
                <div>
                  <label className="label">Número do cartão</label>
                  <input className="input" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} placeholder="0000 0000 0000 0000" />
                </div>
                <div>
                  <label className="label">Nome impresso</label>
                  <input className="input" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} placeholder="NOME COMO NO CARTÃO" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Validade</label>
                    <input className="input" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} placeholder="MM/AA" />
                  </div>
                  <div>
                    <label className="label">CVV</label>
                    <input className="input" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} placeholder="123" />
                  </div>
                </div>
                <p className="text-xs text-slate-500">Modo de teste — nenhuma cobrança real será feita.</p>
              </div>
            )}

            {paymentMethod === "BOLETO" && (
              <div className="rounded-xl bg-slate-50 p-5">
                <p className="text-sm text-slate-600">
                  Você receberá o boleto por e-mail. O pedido será confirmado após a
                  compensação (1 a 2 dias úteis).
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Resumo */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-28">
          <h2 className="mb-4 text-lg font-bold text-brand">Resumo do Pedido</h2>
          <div className="max-h-72 space-y-3 overflow-y-auto">
            {items.map((item) => (
              <div key={item.variantId} className="flex items-center gap-3">
                <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="44px" />
                </div>
                <div className="flex-1">
                  <p className="line-clamp-1 text-sm font-semibold text-brand">{item.name}</p>
                  <p className="text-xs text-slate-500">Tam. {item.size} • Qtd. {item.quantity}</p>
                </div>
                <span className="text-sm font-semibold">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-600">
              <span>Desconto PIX</span>
              <span>-{formatCurrency(discount)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Frete</span>
              <span>{shipping === 0 ? "Grátis" : formatCurrency(shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-black text-brand">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <button onClick={handleSubmit} disabled={loading} className="btn-emerald mt-5 w-full">
            {loading ? "Processando..." : "FINALIZAR PEDIDO"}
          </button>
          <div className="mt-3 flex items-center justify-center gap-1 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-500" /> Compra 100% segura
          </div>
        </aside>
      </div>
    </div>
  );
}
