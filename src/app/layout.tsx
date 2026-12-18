import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { CartProvider } from "@/lib/cart";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "JE WEAR — Essenciais Urbanos",
    template: "%s | JE WEAR",
  },
  description:
    "Camisetas, calças, tênis e óculos com identidade urban streetwear. Frete grátis acima de R$ 199 e até 6x sem juros.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="font-sans">
        <CartProvider>
          {children}
          <Toaster
            position="bottom-right"
            richColors
            toastOptions={{ duration: 3000 }}
          />
        </CartProvider>
      </body>
    </html>
  );
}
