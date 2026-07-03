import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AppToaster } from "@/components/app-toaster";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-space-grotesk",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "emlak-platform",
    template: "%s · emlak-platform",
  },
  description:
    "Telefon videosunu gezilebilir 3B mülk turuna dönüştüren emlak platformu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        {children}
        <AppToaster />
      </body>
    </html>
  );
}
