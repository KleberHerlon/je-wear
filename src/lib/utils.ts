import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `JW-${y}${m}${d}-${rand}`;
}

export function pixDiscount(price: number): number {
  return Math.round(price * 0.95 * 100) / 100;
}

export function calcParcels(total: number, maxParcels = 6): { parcela: number; valor: number } {
  if (total < 50) return { parcela: 1, valor: total };
  let parcela = Math.min(maxParcels, Math.floor(total / 30));
  if (parcela < 1) parcela = 1;
  return { parcela, valor: Math.round((total / parcela) * 100) / 100 };
}

export function shippingByCep(_cep: string, subtotal: number): number {
  if (subtotal >= 199) return 0;
  const digits = _cep.replace(/\D/g, "");
  if (!digits || digits.length < 8) return 19.9;
  const region = Number(digits[0]);
  if (region >= 0 && region <= 1) return 19.9;
  if (region <= 3) return 24.9;
  if (region <= 7) return 29.9;
  return 34.9;
}
