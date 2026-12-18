"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Download, Plus, Trash2, X, ArrowUpRight, ArrowDownRight, Wallet } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TRANSACTION_CATEGORIES } from "@/lib/constants";

type Transaction = {
  id: string;
  type: "INCOME" | "EXPENSE";
  category: string;
  description: string;
  amount: number;
  dueDate: string;
  paid: boolean;
};

export function Financeiro() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: "EXPENSE" as "INCOME" | "EXPENSE",
    category: "OPERACIONAL",
    description: "",
    amount: 0,
    dueDate: new Date().toISOString().slice(0, 10),
    paid: false,
  });

  function load() {
    fetch("/api/transactions")
      .then((r) => r.json())
      .then((d) => setTransactions(d.transactions))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const summary = useMemo(() => {
    const income = transactions.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);
    const cmv = transactions.filter((t) => t.type === "EXPENSE" && t.category === "FORNECEDOR").reduce((s, t) => s + t.amount, 0);
    const balance = income - expense;
    const margin = income > 0 ? (balance / income) * 100 : 0;
    return { income, expense, cmv, balance, margin };
  }, [transactions]);

  const payable = transactions.filter((t) => t.type === "EXPENSE" && !t.paid);
  const receivable = transactions.filter((t) => t.type === "INCOME" && !t.paid);

  async function addTransaction() {
    if (!form.description || form.amount <= 0) {
      toast.error("Preencha descrição e valor");
      return;
    }
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Erro ao salvar lançamento");
      return;
    }
    toast.success("Lançamento adicionado!");
    setShowForm(false);
    setForm({ ...form, description: "", amount: 0 });
    load();
  }

  async function togglePaid(t: Transaction) {
    await fetch(`/api/transactions/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paid: !t.paid }),
    });
    load();
  }

  async function removeTransaction(id: string) {
    if (!confirm("Excluir este lançamento?")) return;
    await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    toast.success("Lançamento excluído");
    load();
  }

  function exportCSV() {
    const header = "Tipo;Categoria;Descrição;Valor;Vencimento;Pago";
    const rows = transactions.map((t) =>
      [
        t.type === "INCOME" ? "Entrada" : "Saída",
        t.category,
        `"${t.description}"`,
        t.amount.toFixed(2).replace(".", ","),
        formatDate(t.dueDate),
        t.paid ? "Sim" : "Não",
      ].join(";")
    );
    const csv = "\uFEFF" + [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "financeiro-je-wear.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const cards = [
    { label: "Entradas", value: formatCurrency(summary.income), icon: ArrowUpRight, color: "text-emerald-600" },
    { label: "Saídas", value: formatCurrency(summary.expense), icon: ArrowDownRight, color: "text-rose-600" },
    { label: "Saldo (Fluxo de Caixa)", value: formatCurrency(summary.balance), icon: Wallet, color: "text-brand" },
    { label: "Margem Operacional", value: `${summary.margin.toFixed(1)}%`, icon: Wallet, color: "text-sky-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-brand">Financeiro</h1>
          <p className="text-sm text-slate-500">Fluxo de caixa, contas a pagar/receber e margem.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-outline">
            <Download className="h-4 w-4" /> Exportar CSV
          </button>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Novo lançamento
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <c.icon className={`h-4 w-4 ${c.color}`} /> {c.label}
            </div>
            <p className="mt-2 text-2xl font-black text-brand">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-bold text-brand">Contas a Pagar ({payable.length})</h2>
          {payable.length === 0 ? (
            <p className="text-sm text-slate-400">Nenhuma conta em aberto.</p>
          ) : (
            <div className="space-y-2">
              {payable.map((t) => (
                <div key={t.id} className="flex justify-between text-sm">
                  <span className="truncate">{t.description}</span>
                  <span className="font-semibold text-rose-600">
                    {formatCurrency(t.amount)} • vence {formatDate(t.dueDate)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-bold text-brand">Contas a Receber ({receivable.length})</h2>
          {receivable.length === 0 ? (
            <p className="text-sm text-slate-400">Nenhum valor em aberto.</p>
          ) : (
            <div className="space-y-2">
              {receivable.map((t) => (
                <div key={t.id} className="flex justify-between text-sm">
                  <span className="truncate">{t.description}</span>
                  <span className="font-semibold text-emerald-600">
                    {formatCurrency(t.amount)} • vence {formatDate(t.dueDate)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-400">
                <th className="p-4">Tipo</th>
                <th className="p-4">Categoria</th>
                <th className="p-4">Descrição</th>
                <th className="p-4">Valor</th>
                <th className="p-4">Vencimento</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">Carregando...</td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.id} className="border-b border-slate-100 last:border-0">
                    <td className="p-4">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${t.type === "INCOME" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                        {t.type === "INCOME" ? "Entrada" : "Saída"}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500">{t.category}</td>
                    <td className="p-4">{t.description}</td>
                    <td className={`p-4 font-semibold ${t.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}`}>
                      {t.type === "INCOME" ? "+" : "-"}{formatCurrency(t.amount)}
                    </td>
                    <td className="p-4 text-slate-500">{formatDate(t.dueDate)}</td>
                    <td className="p-4">
                      <button
                        onClick={() => togglePaid(t)}
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${t.paid ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                      >
                        {t.paid ? "Pago" : "Pendente"}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => removeTransaction(t.id)} className="rounded-lg border border-slate-200 p-2 text-rose-500 hover:bg-rose-50">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-brand">Novo Lançamento</h2>
              <button onClick={() => setShowForm(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label">Tipo</label>
                <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "INCOME" | "EXPENSE" })}>
                  <option value="EXPENSE">Saída (despesa)</option>
                  <option value="INCOME">Entrada (receita)</option>
                </select>
              </div>
              <div>
                <label className="label">Categoria</label>
                <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {TRANSACTION_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Descrição</label>
                <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Ex: Compra de mercadoria" />
              </div>
              <div>
                <label className="label">Valor (R$)</label>
                <input type="number" step="0.01" className="input" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">Vencimento</label>
                <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4" checked={form.paid} onChange={(e) => setForm({ ...form, paid: e.target.checked })} />
                Já pago/recebido
              </label>
              <button onClick={addTransaction} className="btn-primary w-full">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
