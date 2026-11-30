import type { Metadata } from "next";
import { Fredoka, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { MotionProvider } from "@/components/ui/motion-provider";
import { CartProvider } from "@/components/ui/cart-provider";
import { WatchlistProvider } from "@/components/ui/watchlist-provider";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { ThemeDecorations } from "@/components/ui/theme-decorations";
import { getTheme, resolveTheme } from "@/themes/registry";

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
  const forcedThemeId = process.env.ACTIVE_THEME
  const forcedThemeDef = forcedThemeId ? getTheme(forcedThemeId) : undefined
  const forcedTheme = forcedThemeDef?.id
  const forcedMode = forcedThemeDef?.mode ?? 'dark'
  const forcedResolved = forcedThemeDef ? resolveTheme(forcedThemeDef) : undefined
  const inlineStyle = forcedResolved
    ? `:root{${Object.entries(forcedResolved.tokens)
        .map(([k, v]) => `${k}:${v}`)
        .join(';')}}`
    : undefined

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-theme={forcedMode}
      data-theme-id={forcedTheme ?? 'dark'}
      className={`${fredoka.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <head>
        {inlineStyle ? <style dangerouslySetInnerHTML={{ __html: inlineStyle }} /> : null}
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          forcedTheme={forcedTheme}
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
                <ThemeDecorations />
              </MotionProvider>
            </WatchlistProvider>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
