
'use client';

import './globals.css';
// Self-hosted fonts (Google Fonts is unreachable in offline/dev sandboxes).
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/pt-sans/400.css';
import '@fontsource/pt-sans/700.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Toaster } from "@/components/ui/toaster"
import { CartProvider } from '@/hooks/use-cart';
import { SessionProvider } from '@/contexts/SessionProvider';
import { ProductStoreInitializer } from '@/store/product-store-initializer';
import { UserStoreInitializer } from '@/store/user-store-initializer';
import { ThemeProvider } from '@/components/theme-provider';
import { SplashProvider, useSplash } from '@/contexts/SplashProvider';
import { SplashScreen } from '@/components/splash-screen';
import { OrderStoreInitializer } from '@/store/order-store-initializer';
import { BrandStoreInitializer } from '@/store/brand-store-initializer';

function AppContent({ children }: { children: React.ReactNode }) {
  const { isSplashFinished } = useSplash();
  return (
    <>
      {!isSplashFinished ? <SplashScreen /> : (
        <>
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </>
      )}
       <Toaster />
    </>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <title>Don Maris Accessories</title>
        <meta name="description" content="Your one-stop shop for phone accessories." />
      </head>
      <body className="font-body antialiased flex flex-col min-h-screen bg-background">
        <SplashProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <SessionProvider>
              <CartProvider>
                <ProductStoreInitializer />
                <UserStoreInitializer />
                <OrderStoreInitializer />
                <BrandStoreInitializer />
                <AppContent>{children}</AppContent>
              </CartProvider>
            </SessionProvider>
          </ThemeProvider>
        </SplashProvider>
      </body>
    </html>
  );
}
