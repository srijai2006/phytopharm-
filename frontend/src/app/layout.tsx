import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PhytoPharm - Siddha Medicine Intelligence",
  description: "AI-powered healthcare web and mobile application bridging allopathic medicine with Siddha herbal alternatives.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#1e7d5a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased overflow-x-hidden">
      <body className="min-h-full flex flex-col font-sans bg-sage-50 text-sage-900 selection:bg-mint-300 selection:text-sage-900 overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
