import { NextRequest } from "next/server";
import { apiSuccess } from "@/lib/api";
import { shippingByCep } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cep = searchParams.get("cep") ?? "";
  const subtotal = Number(searchParams.get("subtotal") ?? "0");

  const shipping = shippingByCep(cep, subtotal);
  const freeThreshold = 199;

  return apiSuccess({
    shipping,
    freeShipping: shipping === 0,
    freeThreshold,
    deliveryDays: shipping === 0 ? "3 a 6 dias úteis" : "5 a 9 dias úteis",
  });
}
