import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LabSwitcher } from "@/components/prove/lab-switcher";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JARVIS · Piattaforma di controllo",
  description:
    "Cabina di controllo economica e operativa: liquidità, fisco, costi fissi, riunioni, postazioni e archivio video in un unico punto. Mockup interfaccia v1.",
  icons: {
    icon: "/core-mark.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#F8FAFC",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <body
        className={`${inter.variable} ${jetbrains.variable} ${spaceGrotesk.variable} font-sans antialiased`}
      >
        {children}
        <Toaster />
        <Suspense fallback={null}>
          <LabSwitcher />
        </Suspense>
      </body>
    </html>
  );
}
