"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Building2, FileText, Save } from "lucide-react";

type FiscalConfig = {
  id: string;
  companyName: string;
  cnpj: string;
  ie: string | null;
  taxRegime: string | null;
  cfop: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
};

const TAX_REGIMES = [
  { value: "SIMPLES_NACIONAL", label: "Simples Nacional" },
  { value: "LUCRO_PRESUMIDO", label: "Lucro Presumido" },
  { value: "LUCRO_REAL", label: "Lucro Real" },
  { value: "MEI", label: "MEI" },
];

export function Fiscal() {
  const [form, setForm] = useState({
    companyName: "",
    cnpj: "",
    ie: "",
    taxRegime: "SIMPLES_NACIONAL",
    cfop: "5102",
    address: "",
    city: "",
    state: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/fiscal")
      .then((r) => r.json())
      .then((d) => {
        if (d.config) {
          const c: FiscalConfig = d.config;
          setForm({
            companyName: c.companyName,
            cnpj: c.cnpj,
            ie: c.ie ?? "",
            taxRegime: c.taxRegime ?? "SIMPLES_NACIONAL",
            cfop: c.cfop ?? "5102",
            address: c.address ?? "",
            city: c.city ?? "",
            state: c.state ?? "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    if (!form.companyName || form.cnpj.replace(/\D/g, "").length < 14) {
      toast.error("Informe razão social e CNPJ válido");
      return;
    }
    const res = await fetch("/api/fiscal", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName: form.companyName,
        cnpj: form.cnpj,
        ie: form.ie || null,
        taxRegime: form.taxRegime,
        cfop: form.cfop || null,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Erro ao salvar");
      return;
    }
    toast.success("Dados fiscais salvos!");
  }

  if (loading) {
    return <div className="py-20 text-center text-slate-400">Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-brand">Fiscal</h1>
        <p className="text-sm text-slate-500">Dados da empresa e configuração tributária.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-brand">
            <Building2 className="h-4 w-4" /> Dados da Empresa
          </h2>
          <div className="space-y-4">
            <div>
              <label className="label">Razão Social</label>
              <input className="input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
            </div>
            <div>
              <label className="label">CNPJ</label>
              <input className="input" value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} placeholder="00.000.000/0000-00" />
            </div>
            <div>
              <label className="label">Inscrição Estadual (IE)</label>
              <input className="input" value={form.ie} onChange={(e) => setForm({ ...form, ie: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Endereço</label>
                <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div>
                <label className="label">Cidade</label>
                <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div>
                <label className="label">Estado (UF)</label>
                <input className="input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase().slice(0, 2) })} />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-brand">
            <FileText className="h-4 w-4" /> Configuração Tributária
          </h2>
          <div className="space-y-4">
            <div>
              <label className="label">Regime Tributário</label>
              <select className="input" value={form.taxRegime} onChange={(e) => setForm({ ...form, taxRegime: e.target.value })}>
                {TAX_REGIMES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">CFOP Padrão</label>
              <input className="input" value={form.cfop} onChange={(e) => setForm({ ...form, cfop: e.target.value })} placeholder="5102" />
              <p className="mt-1 text-xs text-slate-400">5102 = venda interestadual; 5101 = venda estadual (exemplos).</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <p className="font-semibold text-brand">Como funciona</p>
              <p className="mt-1">
                Os campos fiscais (NCM, CEST, Origem, Unidade) são configurados por
                produto na aba Produtos & Estoque. O espelho de NF-e usa estes dados +
                os dados da empresa para simular a nota. A emissão real está preparada
                em <code className="rounded bg-slate-200 px-1">services/fiscalService.ts</code>.
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <button onClick={save} className="btn-primary">
          <Save className="h-4 w-4" /> Salvar configurações
        </button>
      </div>
    </div>
  );
}
