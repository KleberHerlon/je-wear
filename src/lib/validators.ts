import { z } from "zod";

// ---------------------------------------------------------------------------
// Autenticação
// ---------------------------------------------------------------------------
export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
});

// ---------------------------------------------------------------------------
// Produtos
// ---------------------------------------------------------------------------
export const variantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().min(3, "SKU obrigatório"),
  color: z.string().min(1, "Cor obrigatória"),
  size: z.string().min(1, "Tamanho obrigatório"),
  price: z.coerce.number().positive("Preço deve ser positivo"),
  costPrice: z.coerce.number().min(0, "Custo inválido"),
  stock: z.coerce.number().int().min(0, "Estoque inválido"),
  minStock: z.coerce.number().int().min(0, "Estoque mínimo inválido"),
});

export const productSchema = z.object({
  name: z.string().min(3, "Nome deve ter ao menos 3 caracteres"),
  slug: z.string().min(3, "Slug obrigatório"),
  description: z.string().min(10, "Descrição muito curta"),
  category: z.enum(["CAMISETA", "CALCA", "TENIS", "OCULOS"]),
  images: z.array(z.string()).min(1, "Adicione ao menos 1 imagem"),
  featured: z.boolean().default(false),
  bestSeller: z.boolean().default(false),
  active: z.boolean().default(true),
  ncm: z.string().optional().nullable(),
  cest: z.string().optional().nullable(),
  origin: z.string().optional().nullable(),
  unit: z.string().optional().nullable(),
  variants: z.array(variantSchema).min(1, "Adicione ao menos 1 variação"),
});

// ---------------------------------------------------------------------------
// Pedidos
// ---------------------------------------------------------------------------
export const orderItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.coerce.number().int().positive(),
});

export const checkoutSchema = z.object({
  items: z.array(orderItemSchema).min(1, "Carrinho vazio"),
  customerName: z.string().min(3, "Nome obrigatório"),
  customerEmail: z.string().email("E-mail inválido"),
  customerPhone: z.string().min(10, "Telefone inválido"),
  cep: z.string().min(8, "CEP inválido"),
  address: z.string().min(3, "Endereço obrigatório"),
  number: z.string().min(1, "Número obrigatório"),
  complement: z.string().optional(),
  neighborhood: z.string().min(2, "Bairro obrigatório"),
  city: z.string().min(2, "Cidade obrigatória"),
  state: z.string().length(2, "UF inválida"),
  shipping: z.coerce.number().min(0),
  discount: z.coerce.number().min(0).default(0),
  paymentMethod: z.enum(["PIX", "CARD", "BOLETO"]),
});

export const orderStatusSchema = z.object({
  status: z.enum(["AGUARDANDO_PAGAMENTO", "PAGO", "SEPARANDO", "ENVIADO", "ENTREGUE", "CANCELADO"]),
  trackingCode: z.string().optional().nullable(),
});

// ---------------------------------------------------------------------------
// Estoque
// ---------------------------------------------------------------------------
export const stockMovementSchema = z.object({
  variantId: z.string().min(1),
  type: z.enum(["IN", "OUT", "ADJUST"]),
  quantity: z.coerce.number().int().positive("Quantidade deve ser positiva"),
  reason: z.string().min(2, "Motivo obrigatório"),
});

// ---------------------------------------------------------------------------
// Financeiro
// ---------------------------------------------------------------------------
export const transactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.enum(["VENDA", "FORNECEDOR", "MARKETING", "OPERACIONAL", "IMPOSTO", "OUTRO"]),
  description: z.string().min(3, "Descrição obrigatória"),
  amount: z.coerce.number().positive("Valor deve ser positivo"),
  dueDate: z.string().min(1, "Data de vencimento obrigatória"),
  paid: z.boolean().default(false),
});

// ---------------------------------------------------------------------------
// Fiscal
// ---------------------------------------------------------------------------
export const fiscalConfigSchema = z.object({
  companyName: z.string().min(3, "Razão social obrigatória"),
  cnpj: z.string().min(14, "CNPJ inválido"),
  ie: z.string().optional().nullable(),
  taxRegime: z.string().optional().nullable(),
  cfop: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
});
