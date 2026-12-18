import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function img(label: string, bg = "0F172A", fg = "FFFFFF") {
  return `https://placehold.co/800x1000/${bg}/${fg}?text=${encodeURIComponent(label)}`;
}

async function main() {
  console.log("🌱 Iniciando seed JE WEAR...");

  // -------------------------------------------------------------------------
  // 1. Usuário admin padrão
  // -------------------------------------------------------------------------
  const passwordHash = await bcrypt.hash("AdminJeWear2026!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@jewear.com.br" },
    update: {},
    create: {
      name: "Josafá Esdras",
      email: "admin@jewear.com.br",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log("👤 Admin criado:", admin.email);

  // -------------------------------------------------------------------------
  // 2. Configuração fiscal padrão
  // -------------------------------------------------------------------------
  const fiscal = await prisma.fiscalConfig.upsert({
    where: { id: "fiscal-config-001" },
    update: {},
    create: {
      id: "fiscal-config-001",
      companyName: "JE WEAR COMÉRCIO DE VESTUÁRIO LTDA",
      cnpj: "12.345.678/0001-90",
      ie: "123.456.789.000",
      taxRegime: "SIMPLES_NACIONAL",
      cfop: "5102",
      address: "Rua dos Estilistas, 100",
      city: "São Paulo",
      state: "SP",
    },
  });
  console.log("🏢 Config fiscal:", fiscal.companyName);

  // -------------------------------------------------------------------------
  // 3. Produtos
  // -------------------------------------------------------------------------
  type SeedProduct = {
    name: string;
    slug: string;
    description: string;
    category: string;
    images: string[];
    featured: boolean;
    bestSeller: boolean;
    ncm: string;
    cest: string | null;
    origin: string;
    variants: {
      sku: string;
      color: string;
      size: string;
      price: number;
      costPrice: number;
      stock: number;
      minStock: number;
    }[];
  };

  const products: SeedProduct[] = [
    {
      name: "Camiseta Essential Oversized Preta",
      slug: "camiseta-essential-oversized-preta",
      description:
        "Camiseta oversized em algodão penteado 30.1, modelagem ampla e toque premium. Estampa monograma JE em serigrafia de alta durabilidade. Caimento urbano perfeito para o dia a dia.",
      category: "CAMISETA",
      images: [img("CAMISETA+PRETA"), img("CAMISETA+PRETA+2", "1E293B")],
      featured: true,
      bestSeller: true,
      ncm: "6109.10.00",
      cest: "28.038.00",
      origin: "0",
      variants: [
        { sku: "CAM-ESS-P-M", color: "Preta", size: "P", price: 89.9, costPrice: 32.0, stock: 25, minStock: 5 },
        { sku: "CAM-ESS-P-G", color: "Preta", size: "G", price: 89.9, costPrice: 32.0, stock: 40, minStock: 5 },
        { sku: "CAM-ESS-P-GG", color: "Preta", size: "GG", price: 94.9, costPrice: 32.0, stock: 12, minStock: 5 },
        { sku: "CAM-ESS-P-XG", color: "Preta", size: "XG", price: 94.9, costPrice: 32.0, stock: 3, minStock: 5 },
      ],
    },
    {
      name: "Camiseta Graphic Street Branca",
      slug: "camiseta-graphic-street-branca",
      description:
        "Camiseta branca com estampa graphic street exclusiva JE WEAR. Algodão premium com gramatura média, toque macio e durável. Modelagem reta contemporânea.",
      category: "CAMISETA",
      images: [img("CAMISETA+BRANCA", "F1F5F9", "0F172A"), img("CAMISETA+BRANCA+2", "E2E8F0", "0F172A")],
      featured: false,
      bestSeller: true,
      ncm: "6109.10.00",
      cest: "28.038.00",
      origin: "0",
      variants: [
        { sku: "CAM-GRF-B-P", color: "Branca", size: "P", price: 84.9, costPrice: 30.0, stock: 18, minStock: 5 },
        { sku: "CAM-GRF-B-M", color: "Branca", size: "M", price: 84.9, costPrice: 30.0, stock: 30, minStock: 5 },
        { sku: "CAM-GRF-B-G", color: "Branca", size: "G", price: 84.9, costPrice: 30.0, stock: 0, minStock: 5 },
        { sku: "CAM-GRF-B-GG", color: "Branca", size: "GG", price: 89.9, costPrice: 30.0, stock: 8, minStock: 5 },
      ],
    },
    {
      name: "Calça Cargo Tática Urbana",
      slug: "calca-cargo-tatica-urbana",
      description:
        "Calça cargo com bolsos utilitários, tecido sarja resistente e elastano para conforto. Modelagem jogger/reta com ajuste no tornozelo. Essencial streetwear.",
      category: "CALCA",
      images: [img("CALCA+CARGO", "1E293B"), img("CALCA+CARGO+2", "0F172A")],
      featured: true,
      bestSeller: false,
      ncm: "6203.42.00",
      cest: "28.038.00",
      origin: "0",
      variants: [
        { sku: "CAL-CRG-CA-38", color: "Caqui", size: "38", price: 189.9, costPrice: 75.0, stock: 15, minStock: 5 },
        { sku: "CAL-CRG-CA-40", color: "Caqui", size: "40", price: 189.9, costPrice: 75.0, stock: 22, minStock: 5 },
        { sku: "CAL-CRG-CA-42", color: "Caqui", size: "42", price: 189.9, costPrice: 75.0, stock: 4, minStock: 5 },
        { sku: "CAL-CRG-CA-44", color: "Caqui", size: "44", price: 199.9, costPrice: 75.0, stock: 9, minStock: 5 },
      ],
    },
    {
      name: "Calça Jeans Wide Leg Lavagem Média",
      slug: "calca-jeans-wide-leg",
      description:
        "Calça jeans wide leg com lavagem média e caimento despojado. Denim 100% algodão de alta densidade, modelagem ampla e visual atemporal.",
      category: "CALCA",
      images: [img("CALCA+JEANS", "334155"), img("CALCA+JEANS+2", "475569")],
      featured: false,
      bestSeller: false,
      ncm: "6203.42.00",
      cest: "28.038.00",
      origin: "0",
      variants: [
        { sku: "CAL-JNS-AZ-38", color: "Azul", size: "38", price: 219.9, costPrice: 95.0, stock: 10, minStock: 5 },
        { sku: "CAL-JNS-AZ-40", color: "Azul", size: "40", price: 219.9, costPrice: 95.0, stock: 14, minStock: 5 },
        { sku: "CAL-JNS-AZ-42", color: "Azul", size: "42", price: 219.9, costPrice: 95.0, stock: 16, minStock: 5 },
        { sku: "CAL-JNS-AZ-44", color: "Azul", size: "44", price: 229.9, costPrice: 95.0, stock: 2, minStock: 5 },
      ],
    },
    {
      name: "Tênis Runner Tech Preto",
      slug: "tenis-runner-tech-preto",
      description:
        "Tênis com cabedal em mesh respirável e entressola em EVA de alta absorção. Solado emborrachado antiderrapante. Conforto e estilo para o uso diário.",
      category: "TENIS",
      images: [img("TENIS+PRETO", "000000"), img("TENIS+PRETO+2", "1E293B")],
      featured: true,
      bestSeller: true,
      ncm: "6402.99.90",
      cest: null,
      origin: "0",
      variants: [
        { sku: "TEN-RUN-P-39", color: "Preto", size: "39", price: 299.9, costPrice: 130.0, stock: 12, minStock: 5 },
        { sku: "TEN-RUN-P-40", color: "Preto", size: "40", price: 299.9, costPrice: 130.0, stock: 20, minStock: 5 },
        { sku: "TEN-RUN-P-41", color: "Preto", size: "41", price: 299.9, costPrice: 130.0, stock: 8, minStock: 5 },
        { sku: "TEN-RUN-P-42", color: "Preto", size: "42", price: 309.9, costPrice: 130.0, stock: 1, minStock: 5 },
      ],
    },
    {
      name: "Tênis Court Classic Branco",
      slug: "tenis-court-classic-branco",
      description:
        "Tênis estilo court com couro sintético premium, solado vulcanizado e detalhes minimalistas. Peça versátil que combina com tudo.",
      category: "TENIS",
      images: [img("TENIS+BRANCO", "E2E8F0", "0F172A"), img("TENIS+BRANCO+2", "F1F5F9", "0F172A")],
      featured: false,
      bestSeller: false,
      ncm: "6402.99.90",
      cest: null,
      origin: "0",
      variants: [
        { sku: "TEN-CRT-B-39", color: "Branco", size: "39", price: 279.9, costPrice: 120.0, stock: 6, minStock: 5 },
        { sku: "TEN-CRT-B-40", color: "Branco", size: "40", price: 279.9, costPrice: 120.0, stock: 18, minStock: 5 },
        { sku: "TEN-CRT-B-41", color: "Branco", size: "41", price: 279.9, costPrice: 120.0, stock: 21, minStock: 5 },
        { sku: "TEN-CRT-B-42", color: "Branco", size: "42", price: 289.9, costPrice: 120.0, stock: 11, minStock: 5 },
      ],
    },
    {
      name: "Óculos de Sol Wayfarer Preto",
      slug: "oculos-sol-wayfarer-preto",
      description:
        "Óculos de sol estilo wayfarer com armação em acetato premium e lentes UV400 com proteção total. Design atemporal e robusto.",
      category: "OCULOS",
      images: [img("OCULOS+PRETO", "0F172A"), img("OCULOS+PRETO+2", "1E293B")],
      featured: false,
      bestSeller: true,
      ncm: "9004.10.00",
      cest: null,
      origin: "0",
      variants: [
        { sku: "OCU-WAY-P-U", color: "Preto", size: "Único", price: 159.9, costPrice: 55.0, stock: 40, minStock: 5 },
      ],
    },
    {
      name: "Óculos de Sol Round Acetato Verde",
      slug: "oculos-sol-round-verde",
      description:
        "Óculos redondo com armação em acetato translúcido esmeralda e lentes esverdeadas. Estilo retrô com acabamento moderno.",
      category: "OCULOS",
      images: [img("OCULOS+VERDE", "064E3B"), img("OCULOS+VERDE+2", "10B981")],
      featured: true,
      bestSeller: false,
      ncm: "9004.10.00",
      cest: null,
      origin: "0",
      variants: [
        { sku: "OCU-RND-V-U", color: "Verde", size: "Único", price: 169.9, costPrice: 58.0, stock: 3, minStock: 5 },
      ],
    },
  ];

  for (const p of products) {
    const { variants, ...productData } = p;
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...productData,
        images: JSON.stringify(p.images),
        price: variants[0].price,
        costPrice: variants[0].costPrice,
        variants: { create: variants },
      },
    });
  }
  console.log(`👕 ${products.length} produtos criados com variações/SKUs`);

  // -------------------------------------------------------------------------
  // 4. Pedidos mockados
  // -------------------------------------------------------------------------
  const allVariants = await prisma.productVariant.findMany({
    include: { product: true },
  });

  function pick(sku: string) {
    return allVariants.find((v) => v.sku === sku)!;
  }

  const ordersSeed: {
    orderNumber: string;
    status: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    cep: string;
    address: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    shipping: number;
    discount: number;
    paymentMethod: string;
    paidAt?: Date;
    daysAgo: number;
    items: { sku: string; quantity: number }[];
  }[] = [
    {
      orderNumber: "JW-20261215-0001",
      status: "ENTREGUE",
      customerName: "Lucas Almeida",
      customerEmail: "lucas.almeida@gmail.com",
      customerPhone: "(11) 98888-1111",
      cep: "01310-100",
      address: "Avenida Paulista",
      number: "1000",
      neighborhood: "Bela Vista",
      city: "São Paulo",
      state: "SP",
      shipping: 0,
      discount: 0,
      paymentMethod: "PIX",
      paidAt: new Date(),
      daysAgo: 12,
      items: [
        { sku: "CAM-ESS-P-G", quantity: 2 },
        { sku: "TEN-RUN-P-41", quantity: 1 },
      ],
    },
    {
      orderNumber: "JW-20261216-0002",
      status: "ENVIADO",
      customerName: "Mariana Souza",
      customerEmail: "mariana.souza@hotmail.com",
      customerPhone: "(21) 97777-2222",
      cep: "22031-000",
      address: "Rua Barata Ribeiro",
      number: "500",
      neighborhood: "Copacabana",
      city: "Rio de Janeiro",
      state: "RJ",
      shipping: 19.9,
      discount: 0,
      paymentMethod: "CARD",
      paidAt: new Date(),
      daysAgo: 8,
      items: [{ sku: "CAL-CRG-CA-40", quantity: 1 }],
    },
    {
      orderNumber: "JW-20261217-0003",
      status: "SEPARANDO",
      customerName: "Pedro Henrique",
      customerEmail: "pedro.h@outlook.com",
      customerPhone: "(31) 96666-3333",
      cep: "30130-000",
      address: "Rua da Bahia",
      number: "800",
      neighborhood: "Centro",
      city: "Belo Horizonte",
      state: "MG",
      shipping: 0,
      discount: 0,
      paymentMethod: "PIX",
      paidAt: new Date(),
      daysAgo: 4,
      items: [
        { sku: "OCU-WAY-P-U", quantity: 1 },
        { sku: "CAM-GRF-B-M", quantity: 1 },
      ],
    },
    {
      orderNumber: "JW-20261218-0004",
      status: "PAGO",
      customerName: "Ana Beatriz",
      customerEmail: "ana.beatriz@gmail.com",
      customerPhone: "(51) 95555-4444",
      cep: "90010-000",
      address: "Rua dos Andradas",
      number: "300",
      neighborhood: "Centro Histórico",
      city: "Porto Alegre",
      state: "RS",
      shipping: 24.9,
      discount: 0,
      paymentMethod: "CARD",
      paidAt: new Date(),
      daysAgo: 2,
      items: [{ sku: "TEN-CRT-B-40", quantity: 1 }],
    },
    {
      orderNumber: "JW-20261218-0005",
      status: "AGUARDANDO_PAGAMENTO",
      customerName: "Carlos Eduardo",
      customerEmail: "cadu@gmail.com",
      customerPhone: "(11) 94444-5555",
      cep: "04538-000",
      address: "Rua Funchal",
      number: "200",
      neighborhood: "Vila Olímpia",
      city: "São Paulo",
      state: "SP",
      shipping: 0,
      discount: 0,
      paymentMethod: "BOLETO",
      daysAgo: 1,
      items: [{ sku: "CAL-JNS-AZ-42", quantity: 2 }],
    },
    {
      orderNumber: "JW-20261218-0006",
      status: "CANCELADO",
      customerName: "Fernanda Lima",
      customerEmail: "fernanda.lima@gmail.com",
      customerPhone: "(41) 93333-6666",
      cep: "80010-000",
      address: "Rua XV de Novembro",
      number: "150",
      neighborhood: "Centro",
      city: "Curitiba",
      state: "PR",
      shipping: 19.9,
      discount: 0,
      paymentMethod: "PIX",
      daysAgo: 3,
      items: [{ sku: "OCU-RND-V-U", quantity: 1 }],
    },
  ];

  const now = Date.now();
  for (const o of ordersSeed) {
    const createdAt = new Date(now - o.daysAgo * 24 * 60 * 60 * 1000);
    const items = o.items.map((it) => {
      const v = pick(it.sku);
      return {
        variantId: v.id,
        productId: v.productId,
        quantity: it.quantity,
        unitPrice: v.price,
        total: v.price * it.quantity,
      };
    });
    const subtotal = items.reduce((sum, it) => sum + it.total, 0);
    const total = subtotal + o.shipping - o.discount;

    const exists = await prisma.order.findUnique({ where: { orderNumber: o.orderNumber } });
    if (exists) continue;

    await prisma.order.create({
      data: {
        orderNumber: o.orderNumber,
        userId: admin.id,
        status: o.status,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        customerPhone: o.customerPhone,
        cep: o.cep,
        address: o.address,
        number: o.number,
        neighborhood: o.neighborhood,
        city: o.city,
        state: o.state,
        shipping: o.shipping,
        discount: o.discount,
        subtotal,
        total,
        paymentMethod: o.paymentMethod,
        paidAt: o.paidAt ?? null,
        createdAt,
        updatedAt: createdAt,
        items: { create: items },
      },
    });
  }
  console.log(`📦 ${ordersSeed.length} pedidos mockados criados`);

  // -------------------------------------------------------------------------
  // 5. Lançamentos financeiros
  // -------------------------------------------------------------------------
  const incomeTx: {
    description: string;
    category: string;
    amount: number;
    daysAgo: number;
  }[] = [
    { description: "Venda JW-20261215-0001", category: "VENDA", amount: 199.7, daysAgo: 12 },
    { description: "Venda JW-20261216-0002", category: "VENDA", amount: 209.8, daysAgo: 8 },
    { description: "Venda JW-20261217-0003", category: "VENDA", amount: 214.8, daysAgo: 4 },
    { description: "Venda JW-20261218-0004", category: "VENDA", amount: 304.8, daysAgo: 2 },
  ];

  const expenseTx: {
    description: string;
    category: string;
    amount: number;
    daysAgo: number;
  }[] = [
    { description: "Compra de mercadoria - Fornecedor ABC", category: "FORNECEDOR", amount: 2500, daysAgo: 20 },
    { description: "Tráfego pago Instagram", category: "MARKETING", amount: 600, daysAgo: 15 },
    { description: "Aluguel do estoque", category: "OPERACIONAL", amount: 1200, daysAgo: 10 },
    { description: "Impostos Simples Nacional", category: "IMPOSTO", amount: 450, daysAgo: 5 },
    { description: "Embalagens e etiquetas", category: "OPERACIONAL", amount: 180, daysAgo: 3 },
  ];

  for (const t of incomeTx) {
    const dueDate = new Date(now - t.daysAgo * 24 * 60 * 60 * 1000);
    const exists = await prisma.financialTransaction.findFirst({
      where: { description: t.description },
    });
    if (exists) continue;
    await prisma.financialTransaction.create({
      data: {
        type: "INCOME",
        category: t.category,
        description: t.description,
        amount: t.amount,
        dueDate,
        paid: true,
      },
    });
  }

  for (const t of expenseTx) {
    const dueDate = new Date(now - t.daysAgo * 24 * 60 * 60 * 1000);
    const exists = await prisma.financialTransaction.findFirst({
      where: { description: t.description },
    });
    if (exists) continue;
    await prisma.financialTransaction.create({
      data: {
        type: "EXPENSE",
        category: t.category,
        description: t.description,
        amount: t.amount,
        dueDate,
        paid: true,
      },
    });
  }
  console.log("💰 Lançamentos financeiros criados");

  console.log("✅ Seed concluída com sucesso!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
