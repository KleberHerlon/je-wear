"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, FileText, X } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { ORDER_STATUS, ORDER_STATUS_FLOW, PAYMENT_METHODS } from "@/lib/constants";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  cep: string;
  address: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  shipping: number;
  discount: number;
  subtotal: number;
  total: number;
  paymentMethod: string;
  trackingCode: string | null;
  paidAt: string | null;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    unitPrice: number;
    total: number;
    product: { name: string; slug: string };
    variant: { color: string; size: string; sku: string };
  }[];
};

type Invoice = {
  number: string;
  series: string;
  issueDate: string;
  emitter: { companyName: string; cnpj: string; ie: string | null; address: string | null; city: string | null; state: string | null; taxRegime: string | null };
  customer: { name: string; email: string; phone: string; address: string; number: string; neighborhood: string; city: string; state: string; cep: string };
  lines: { description: string; ncm: string | null; cest: string | null; origin: string | null; unit: string | null; quantity: number; unitPrice: number; total: number }[];
  totals: { productsTotal: number; shipping: number; discount: number; grossTotal: number; baseIcms: number; icmsValue: number; basePisCofins: number; pisCofinsValue: number; netTotal: number };
};

export function OrderDetail({ id }: { id: string }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState("");
  const [tracking, setTracking] = useState("");
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setOrder(d.order);
        setStatus(d.order.status);
        setTracking(d.order.trackingCode ?? "");
      });
  }, [id]);

  async function updateStatus() {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, trackingCode: tracking }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Erro ao atualizar status");
      return;
    }
    toast.success("Status atualizado!");
    setOrder(data.order);
    router.refresh();
  }

  async function cancelOrder() {
    if (!confirm("Cancelar este pedido? O estoque será estornado automaticamente se o pedido já estiver pago.")) return;
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELADO", trackingCode: tracking }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Erro ao cancelar pedido");
      return;
    }
    toast.success("Pedido cancelado!");
    setOrder(data.order);
    setStatus(data.order.status);
    router.refresh();
  }

  async function generateInvoice() {
    const res = await fetch(`/api/orders/${id}/invoice`);
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Erro ao gerar NF-e");
      return;
    }
    setInvoice(data.invoice);
    setShowInvoice(true);
  }

  if (!order) {
    return <div className="py-20 text-center text-slate-400">Carregando pedido...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/pedidos" className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-black text-brand">{order.orderNumber}</h1>
            <p className="text-sm text-slate-500">{formatDateTime(order.createdAt)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={generateInvoice} className="btn-outline">
            <FileText className="h-4 w-4" /> Espelho NF-e
          </button>
          {order.status !== "CANCELADO" && (
            <button onClick={cancelOrder} className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-6 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50">
              Cancelar Pedido
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-sm font-bold text-brand">Itens do pedido</h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0">
                  <div>
                    <p className="font-semibold text-brand">{item.product.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.variant.color} / Tam. {item.variant.size} • SKU {item.variant.sku} • Qtd. {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold">{formatCurrency(item.total)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Frete</span>
                <span>{formatCurrency(order.shipping)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Desconto</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
              <div className="flex justify-between pt-2 text-lg font-black text-brand">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-sm font-bold text-brand">Cliente & Entrega</h2>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Nome</p>
                <p className="font-semibold">{order.customerName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">E-mail</p>
                <p className="font-semibold">{order.customerEmail}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Telefone</p>
                <p className="font-semibold">{order.customerPhone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Pagamento</p>
                <p className="font-semibold">{PAYMENT_METHODS[order.paymentMethod]}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-400">Endereço</p>
                <p className="font-semibold">
                  {order.address}, {order.number}
                  {order.complement ? ` — ${order.complement}` : ""} • {order.neighborhood}
                  <br />
                  {order.city} / {order.state} • CEP {order.cep}
                </p>
              </div>
            </div>
          </section>
        </div>

        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-bold text-brand">Status do pedido</h2>
          <div className="mb-4 flex items-center gap-2">
            {ORDER_STATUS_FLOW.map((s, i) => {
              const activeIndex = ORDER_STATUS_FLOW.indexOf(
                order.status === "CANCELADO" ? "AGUARDANDO_PAGAMENTO" : order.status
              );
              const done = i <= activeIndex;
              return (
                <div key={s} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${
                      done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <span className="text-center text-[10px] font-semibold text-slate-500">
                    {ORDER_STATUS[s]?.label.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">Alterar status</label>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                {Object.entries(ORDER_STATUS).map(([value, s]) => (
                  <option key={value} value={value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Código de rastreamento</label>
              <input className="input" value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Ex: BR123456789" />
            </div>
            <button onClick={updateStatus} className="btn-primary w-full">
              Atualizar pedido
            </button>
          </div>
        </section>
      </div>

      {showInvoice && invoice && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black text-brand">Espelho de NF-e (Simulada)</h2>
              <button onClick={() => setShowInvoice(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 flex justify-between rounded-xl bg-slate-50 p-4 text-sm">
              <div>
                <p className="text-xs text-slate-400">Emitente</p>
                <p className="font-bold">{invoice.emitter.companyName}</p>
                <p>CNPJ: {invoice.emitter.cnpj}</p>
                {invoice.emitter.ie && <p>IE: {invoice.emitter.ie}</p>}
                <p>Regime: {invoice.emitter.taxRegime}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Nº / Série</p>
                <p className="font-bold">{invoice.number} / {invoice.series}</p>
                <p className="text-xs text-slate-400">Emissão</p>
                <p>{invoice.issueDate}</p>
              </div>
            </div>

            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-400">
                  <th className="py-2 pr-2">Descrição</th>
                  <th className="py-2 pr-2">NCM</th>
                  <th className="py-2 pr-2">Qtd</th>
                  <th className="py-2 pr-2">V. Unit</th>
                  <th className="py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lines.map((l, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2 pr-2">{l.description}</td>
                    <td className="py-2 pr-2">{l.ncm ?? "—"}</td>
                    <td className="py-2 pr-2">{l.quantity}</td>
                    <td className="py-2 pr-2">{formatCurrency(l.unitPrice)}</td>
                    <td className="py-2">{formatCurrency(l.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 ml-auto w-64 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Produtos</span>
                <span>{formatCurrency(invoice.totals.productsTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Frete</span>
                <span>{formatCurrency(invoice.totals.shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Desconto</span>
                <span>-{formatCurrency(invoice.totals.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ICMS</span>
                <span>{formatCurrency(invoice.totals.icmsValue)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-black">
                <span>Total</span>
                <span>{formatCurrency(invoice.totals.netTotal)}</span>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Documento simulado para fins de demonstração. Integração com APIs reais
              (FocusNFe, Bling, Tiny) disponível em services/fiscalService.ts.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
