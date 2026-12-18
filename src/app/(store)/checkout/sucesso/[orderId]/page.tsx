import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { PAYMENT_METHODS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function SuccessPage({ params }: { params: { orderId: string } }) {
  const order = await prisma.order.findUnique({ where: { id: params.orderId } });
  if (!order) notFound();

  return (
    <div className="container-site flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-9 w-9 text-emerald-600" />
        </div>
        <h1 className="mt-5 text-2xl font-black text-brand">Pedido confirmado!</h1>
        <p className="mt-2 text-slate-500">
          Obrigado pela compra. Você receberá as atualizações por e-mail.
        </p>

        <div className="mt-6 space-y-3 rounded-2xl bg-brand-lighter p-5 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Número do pedido</span>
            <span className="font-bold text-brand">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Pagamento</span>
            <span className="font-semibold">{PAYMENT_METHODS[order.paymentMethod]}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Status</span>
            <span className="font-semibold text-amber-600">Aguardando Pagamento</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-3">
            <span className="font-bold text-brand">Total</span>
            <span className="font-black text-brand">{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Link href="/produtos" className="btn-primary w-full">
            Continuar comprando
          </Link>
          <Link href="/" className="text-sm font-semibold text-slate-500 hover:text-brand">
            Voltar para a home
          </Link>
        </div>
      </div>
    </div>
  );
}
