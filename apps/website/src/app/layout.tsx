import React from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "RE Intelligence Platform | Bloomberg for Indian Commercial Real Estate",
  description: "Enterprise analytics, real-time REIT tracking, GIS infrastructure overlay mapping, and server-side deal underwriting calculations.",
  keywords: ["Indian REITs", "Commercial Real Estate", "Gati Shakti Overlay", "Mangalore Warehouses", "Kaveri Land Titles"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${plusJakarta.variable} font-sans bg-darkBg text-gray-100 min-h-screen flex flex-col`}>
        {children}
      </body>
    </html>
  );
}
