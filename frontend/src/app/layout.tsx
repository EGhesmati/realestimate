import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/body/redux/provider";
import GoogleAuthProviderWrapper from "@/body/auth/providers/GoogleAuthProvider";
import AuthGuard from "@/body/auth/components/AuthGuard";

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700", "800"],
});

const figtree = Figtree({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "RealEstimate — Gayrimenkul İlan ve Yönetim Platformu",
  description:
    "Türkiye genelinde satılık ve kiralık konut, iş yeri ve arsa ilanlarını detaylı filtrelerle inceleyin, doğrulanmış satıcılarla doğrudan iletişime geçin.",
  keywords: ["gayrimenkul", "ev", "daire", "satılık", "kiralık", "emlak", "arsa", "realestimate"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${bricolage.variable} ${figtree.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased bg-[#F5F3EE] text-[#171F1C] selection:bg-[#1B6B50]/20 selection:text-[#152520]">
        <ReduxProvider>
          <GoogleAuthProviderWrapper>
            <AuthGuard>{children}</AuthGuard>
          </GoogleAuthProviderWrapper>
        </ReduxProvider>
      </body>
    </html>
  );
}
