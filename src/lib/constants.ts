export const CATEGORIES = [
  { value: "CAMISETA", label: "Camisetas", slug: "camisetas" },
  { value: "CALCA", label: "Calças", slug: "calcas" },
  { value: "TENIS", label: "Tênis", slug: "tenis" },
  { value: "OCULOS", label: "Óculos", slug: "oculos" },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]["value"];

export const CATEGORY_LABEL: Record<string, string> = {
  CAMISETA: "Camiseta",
  CALCA: "Calça",
  TENIS: "Tênis",
  OCULOS: "Óculos",
};

export const SIZES_BY_CATEGORY: Record<string, string[]> = {
  CAMISETA: ["P", "M", "G", "GG", "XG"],
  CALCA: ["38", "40", "42", "44", "46"],
  TENIS: ["38", "39", "40", "41", "42", "43", "44"],
  OCULOS: ["Único"],
};

export const ORDER_STATUS: Record<string, { label: string; color: string }> = {
  AGUARDANDO_PAGAMENTO: { label: "Aguardando Pagamento", color: "bg-amber-100 text-amber-700" },
  PAGO: { label: "Pago", color: "bg-emerald-100 text-emerald-700" },
  SEPARANDO: { label: "Separando", color: "bg-sky-100 text-sky-700" },
  ENVIADO: { label: "Enviado", color: "bg-indigo-100 text-indigo-700" },
  ENTREGUE: { label: "Entregue", color: "bg-slate-200 text-slate-700" },
  CANCELADO: { label: "Cancelado", color: "bg-rose-100 text-rose-700" },
};

export const ORDER_STATUS_FLOW: string[] = [
  "AGUARDANDO_PAGAMENTO",
  "PAGO",
  "SEPARANDO",
  "ENVIADO",
  "ENTREGUE",
];

export const TRANSACTION_CATEGORIES = [
  "VENDA",
  "FORNECEDOR",
  "MARKETING",
  "OPERACIONAL",
  "IMPOSTO",
  "OUTRO",
] as const;

export const PAYMENT_METHODS: Record<string, string> = {
  PIX: "PIX (5% OFF)",
  CARD: "Cartão de Crédito",
  BOLETO: "Boleto Bancário",
};

export const STOCK_MOVEMENT_TYPES: Record<string, string> = {
  IN: "Entrada",
  OUT: "Saída",
  ADJUST: "Ajuste",
};
