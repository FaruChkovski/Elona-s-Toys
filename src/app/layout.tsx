import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { MotionProvider } from "@/components/ui/motion-provider";
import { CartProvider } from "@/components/ui/cart-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: '%s — Elona\'s Toys',
    default: 'Elona\'s Toys',
  },
  description: 'Your One-Stop Kids Store — Toys & Essentials — Quality You Can Trust. Local toy store in Khaldeh, Lebanon. Delivery across Lebanon.',
  metadataBase: new URL('https://elonastoys.com'),
  openGraph: {
    siteName: "Elona's Toys",
    title: "Elona's Toys — Your One-Stop Kids Store",
    description: 'Toys & Essentials — Quality You Can Trust',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Elona's Toys — Your One-Stop Kids Store",
    description: 'Toys & Essentials — Quality You Can Trust',
  },
  robots: 'index, follow',
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <CartProvider>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col">
          <Header user={null} />
          <MotionProvider>{children}</MotionProvider>
        </body>
      </html>
    </CartProvider>
  );
}