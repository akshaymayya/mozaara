import React from "react";
import ReactDOM from "react-dom";

// Polyfill ReactDOM.preload and preconnect for Next.js 14's preloader on React 18
if (ReactDOM && typeof (ReactDOM as any).preload !== "function") {
  (ReactDOM as any).preload = () => {};
}
if (ReactDOM && typeof (ReactDOM as any).preconnect !== "function") {
  (ReactDOM as any).preconnect = () => {};
}

import { Plus_Jakarta_Sans } from "next/font/google";
import ConvexClientProvider from "../components/ConvexClientProvider";
import { ThemeProvider } from "../components/ThemeProvider";
import { ThemeToggle } from "../components/ThemeToggle";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Mozaara | Bloomberg for Indian Commercial Real Estate & Infrastructure",
  description: "Enterprise analytics, real-time REIT tracking, GIS infrastructure overlay mapping, and institutional market intelligence.",
  keywords: ["Indian REITs", "Commercial Real Estate", "Gati Shakti Overlay", "Mangalore Warehouses", "Kaveri Land Titles", "Catifaal"],
  icons: {
    icon: "/mozara-logo.png",
    apple: "/mozara-logo.png",
  },
};

import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConvexAuthNextjsServerProvider>
      <ConvexClientProvider>
        <html lang="en" suppressHydrationWarning>
          <body className={`${plusJakarta.variable} font-sans min-h-screen flex flex-col transition-colors duration-300`}>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange={false}
            >
              {children}
              <ThemeToggle />
            </ThemeProvider>
          </body>
        </html>
      </ConvexClientProvider>
    </ConvexAuthNextjsServerProvider>
  );
}




