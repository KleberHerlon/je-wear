import { OrderDetail } from "@/components/admin/OrderDetail";

export default function AdminPedidoDetalhePage({ params }: { params: { id: string } }) {
  return <OrderDetail id={params.id} />;
}
