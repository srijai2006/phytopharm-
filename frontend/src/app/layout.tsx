import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PhytoPharm - Siddha Medicine Intelligence",
  description: "Futuristic AI-powered healthcare web application bridging allopathic medicine with Siddha herbal alternatives.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-sage-50 text-sage-900 selection:bg-mint-300 selection:text-sage-900">
        {children}
      </body>
    </html>
  );
}
