"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { ORDER_STATUS } from "@/lib/constants";

type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: string;
  total: number;
  paymentMethod: string;
  createdAt: string;
};

export default function AdminPedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (search) params.set("search", search);
    if (start) params.set("start", start);
    if (end) params.set("end", end);

    fetch(`/api/orders?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setOrders(d.orders))
      .finally(() => setLoading(false));
  }, [status, search, start, end]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-brand">Pedidos</h1>
        <p className="text-sm text-slate-500">Gerencie os pedidos da loja.</p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Todos os status</option>
          {Object.entries(ORDER_STATUS).map(([value, s]) => (
            <option key={value} value={value}>
              {s.label}
            </option>
          ))}
        </select>
        <input
          className="input w-auto flex-1 min-w-48"
          placeholder="Buscar por cliente, e-mail ou nº pedido..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input type="date" className="input w-auto" value={start} onChange={(e) => setStart(e.target.value)} />
        <input type="date" className="input w-auto" value={end} onChange={(e) => setEnd(e.target.value)} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-400">
                <th className="p-4">Pedido</th>
                <th className="p-4">Cliente</th>
                <th className="p-4">Pagamento</th>
                <th className="p-4">Status</th>
                <th className="p-4">Total</th>
                <th className="p-4">Data</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Carregando...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Nenhum pedido encontrado.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="p-4">
                      <Link href={`/admin/pedidos/${o.id}`} className="font-semibold text-brand hover:underline">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="p-4">
                      <p className="font-medium">{o.customerName}</p>
                      <p className="text-xs text-slate-400">{o.customerEmail}</p>
                    </td>
                    <td className="p-4 text-slate-500">{o.paymentMethod}</td>
                    <td className="p-4">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${ORDER_STATUS[o.status]?.color ?? ""}`}>
                        {ORDER_STATUS[o.status]?.label ?? o.status}
                      </span>
                    </td>
                    <td className="p-4 font-semibold">{formatCurrency(o.total)}</td>
                    <td className="p-4 text-slate-500">{formatDateTime(o.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
