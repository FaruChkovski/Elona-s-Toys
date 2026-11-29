import type { Metadata } from "next";
import { Fredoka, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { MotionProvider } from "@/components/ui/motion-provider";
import { CartProvider } from "@/components/ui/cart-provider";
import { WatchlistProvider } from "@/components/ui/watchlist-provider";
import { ThemeProvider } from "@/components/ui/theme-provider";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fredoka.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="data-theme"
          storageKey="elonas-toys-theme"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <CartProvider>
            <WatchlistProvider>
              <MotionProvider>
                <Header user={null} />
                <main className="flex-1">{children}</main>
              </MotionProvider>
            </WatchlistProvider>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}