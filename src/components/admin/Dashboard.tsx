"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  Package,
  TrendingUp,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { ORDER_STATUS } from "@/lib/constants";

type DashboardData = {
  kpis: {
    revenueMonth: number;
    revenueToday: number;
    netProfit: number;
    pendingShipping: number;
    lowStock: number;
    cmvMonth: number;
  };
  monthly: { month: string; revenue: number; cmv: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    status: string;
    total: number;
    createdAt: string;
  }[];
  recentActivities: { id: string; action: string; detail: string | null; createdAt: string }[];
};

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="py-20 text-center text-slate-400">Carregando dashboard...</div>;
  }

  const { kpis, monthly } = data;

  const cards = [
    {
      label: "Faturamento (mês)",
      value: formatCurrency(kpis.revenueMonth),
      icon: DollarSign,
      color: "bg-emerald-500",
      hint: `Hoje: ${formatCurrency(kpis.revenueToday)}`,
    },
    {
      label: "Lucro Líquido Estimado",
      value: formatCurrency(kpis.netProfit),
      icon: TrendingUp,
      color: "bg-brand",
      hint: `CMV: ${formatCurrency(kpis.cmvMonth)}`,
    },
    {
      label: "Pedidos Pendentes de Envio",
      value: String(kpis.pendingShipping),
      icon: Package,
      color: "bg-sky-500",
      hint: "Status: Pago",
    },
    {
      label: "Alerta de Estoque Baixo",
      value: String(kpis.lowStock),
      icon: AlertTriangle,
      color: "bg-rose-500",
      hint: "Abaixo de 5 un.",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-brand">Dashboard</h1>
        <p className="text-sm text-slate-500">Visão geral do desempenho da JE WEAR.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <span className="text-sm font-medium text-slate-500">{c.label}</span>
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${c.color} text-white`}>
                <c.icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-black text-brand">{c.value}</p>
            <p className="mt-1 text-xs text-slate-400">{c.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-bold text-brand">Faturamento x CMV (últimos 6 meses)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }}
                />
                <Legend />
                <Bar dataKey="revenue" name="Faturamento" fill="#0F172A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="cmv" name="CMV" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-bold text-brand">Atividades Recentes</h2>
          <div className="space-y-3">
            {data.recentActivities.map((a) => (
              <div key={a.id} className="flex gap-3 border-b border-slate-100 pb-3 last:border-0">
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-brand">{a.detail ?? a.action}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(a.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-brand">Últimos Pedidos</h2>
          <Link href="/admin/pedidos" className="text-xs font-semibold text-emerald-600 hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-400">
                <th className="pb-2 pr-4">Pedido</th>
                <th className="pb-2 pr-4">Cliente</th>
                <th className="pb-2 pr-4">Status</th>
                <th className="pb-2 pr-4">Total</th>
                <th className="pb-2">Data</th>
              </tr>
            </thead>
            <tbody>
              {data.recentOrders.map((o) => (
                <tr key={o.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 font-semibold text-brand">
                    <Link href={`/admin/pedidos/${o.id}`} className="hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">{o.customerName}</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${ORDER_STATUS[o.status]?.color ?? ""}`}>
                      {ORDER_STATUS[o.status]?.label ?? o.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-semibold">{formatCurrency(o.total)}</td>
                  <td className="py-3 text-slate-500">{formatDateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
