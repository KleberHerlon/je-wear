// ---------------------------------------------------------------------------
// services/fiscalService.ts
// Módulo fiscal desacoplado. Gera o "Espelho de NF-e" (nota simulada) com
// dados de impostos e cliente. Pronto para receber integrações reais com
// FocusNFe, Bling, Tiny, Nuvem Fiscal etc. — basta implementar as funções
// marcadas como "adapter" mantendo a mesma assinatura.
// ---------------------------------------------------------------------------

import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export type FiscalConfigData = {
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

export type InvoiceLine = {
  description: string;
  ncm: string | null;
  cest: string | null;
  origin: string | null;
  unit: string | null;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type Invoice = {
  number: string;
  series: string;
  issueDate: string;
  emitter: {
    companyName: string;
    cnpj: string;
    ie: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    taxRegime: string | null;
  };
  customer: {
    name: string;
    email: string;
    phone: string;
    cep: string;
    address: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  lines: InvoiceLine[];
  totals: {
    productsTotal: number;
    shipping: number;
    discount: number;
    grossTotal: number;
    baseIcms: number;
    icmsValue: number;
    basePisCofins: number;
    pisCofinsValue: number;
    netTotal: number;
  };
};

const TAX_REGIME_LABEL: Record<string, string> = {
  SIMPLES_NACIONAL: "Simples Nacional",
  LUCRO_PRESUMIDO: "Lucro Presumido",
  LUCRO_REAL: "Lucro Real",
  MEI: "MEI",
};

export async function getFiscalConfig(): Promise<FiscalConfigData | null> {
  return prisma.fiscalConfig.findFirst({ orderBy: { updatedAt: "desc" } });
}

export async function upsertFiscalConfig(
  data: Omit<FiscalConfigData, "id">
): Promise<FiscalConfigData> {
  const existing = await getFiscalConfig();
  if (existing) {
    return prisma.fiscalConfig.update({
      where: { id: existing.id },
      data,
    });
  }
  return prisma.fiscalConfig.create({ data });
}

// Simula o cálculo de impostos conforme o regime tributário.
// - Simples Nacional: alíquota única simplificada (ex. 6% sobre o total).
// - Lucro Presumido/Real: ICMS (18%) + PIS/COFINS (3,65%) aproximados.
function calculateTaxes(config: FiscalConfigData, grossTotal: number) {
  const regime = config.taxRegime ?? "SIMPLES_NACIONAL";
  if (regime === "SIMPLES_NACIONAL") {
    const rate = 0.06;
    return {
      baseIcms: grossTotal,
      icmsValue: Math.round(grossTotal * rate * 100) / 100,
      basePisCofins: 0,
      pisCofinsValue: 0,
    };
  }
  const baseIcms = grossTotal;
  const icmsValue = Math.round(baseIcms * 0.18 * 100) / 100;
  const pisCofinsValue = Math.round(baseIcms * 0.0365 * 100) / 100;
  return { baseIcms, icmsValue, basePisCofins: baseIcms, pisCofinsValue };
}

export function formatTaxRegime(regime: string | null): string {
  if (!regime) return "Não informado";
  return TAX_REGIME_LABEL[regime] ?? regime;
}

export async function generateInvoice(orderId: string): Promise<Invoice | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: { product: true },
      },
    },
  });
  if (!order) return null;

  const config = await getFiscalConfig();
  if (!config) return null;

  const lines: InvoiceLine[] = order.items.map((item) => ({
    description: item.product.name,
    ncm: item.product.ncm,
    cest: item.product.cest,
    origin: item.product.origin,
    unit: item.product.unit ?? "UN",
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    total: item.total,
  }));

  const productsTotal = lines.reduce((sum, l) => sum + l.total, 0);
  const grossTotal = productsTotal + order.shipping - order.discount;
  const taxes = calculateTaxes(config, grossTotal);

  const issueDate = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(order.paidAt ?? order.createdAt);

  return {
    number: order.orderNumber,
    series: "1",
    issueDate,
    emitter: {
      companyName: config.companyName,
      cnpj: config.cnpj,
      ie: config.ie,
      address: config.address,
      city: config.city,
      state: config.state,
      taxRegime: formatTaxRegime(config.taxRegime),
    },
    customer: {
      name: order.customerName,
      email: order.customerEmail,
      phone: order.customerPhone,
      cep: order.cep,
      address: order.address,
      number: order.number,
      neighborhood: order.neighborhood,
      city: order.city,
      state: order.state,
    },
    lines,
    totals: {
      productsTotal,
      shipping: order.shipping,
      discount: order.discount,
      grossTotal,
      baseIcms: taxes.baseIcms,
      icmsValue: taxes.icmsValue,
      basePisCofins: taxes.basePisCofins,
      pisCofinsValue: taxes.pisCofinsValue,
      netTotal: grossTotal + taxes.icmsValue + taxes.pisCofinsValue,
    },
  };
}

// ---------------------------------------------------------------------------
// ADAPTERS — implementar quando houver integração real de emissão de NF-e
// ---------------------------------------------------------------------------

// FocusNFe: https://focusnfe.com.br
// export async function emitNFeViaFocusNFe(invoice: Invoice) { ... }

// Bling: https://www.bling.com.br
// export async function emitNFeViaBling(invoice: Invoice) { ... }

// Tiny ERP: https://tiny.com.br
// export async function emitNFeViaTiny(invoice: Invoice) { ... }

export function formatInvoiceTotals(invoice: Invoice) {
  return {
    ...invoice.totals,
    productsTotalFmt: formatCurrency(invoice.totals.productsTotal),
    shippingFmt: formatCurrency(invoice.totals.shipping),
    discountFmt: formatCurrency(invoice.totals.discount),
    grossTotalFmt: formatCurrency(invoice.totals.grossTotal),
    icmsValueFmt: formatCurrency(invoice.totals.icmsValue),
    pisCofinsValueFmt: formatCurrency(invoice.totals.pisCofinsValue),
    netTotalFmt: formatCurrency(invoice.totals.netTotal),
  };
}
