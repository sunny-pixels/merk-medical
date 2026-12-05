import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, Roboto_Condensed } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["500", "600", "700", "800"], display: "swap" });

const billFont = Roboto_Condensed({ variable: "--font-bill-face", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "MERK Medical — Wholesale Medicine Ordering",
    template: "%s · MERK Medical",
  },
  description:
    "Search medicines, build wholesale orders and generate professional invoices. MERK Medical — your trusted partner in wholesale healthcare.",
};

export const viewport: Viewport = {
  themeColor: "#102A43",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${billFont.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <Toaster theme="light" position="bottom-right" richColors={false} closeButton />
        </CartProvider>
      </body>
    </html>
  );
}
