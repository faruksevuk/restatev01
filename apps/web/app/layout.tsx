import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "emlak-platform",
  description:
    "Telefon videosunu gezilebilir 3B mülk turuna dönüştüren emlak platformu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-dvh bg-neutral-950 text-neutral-100 antialiased">
        {children}
      </body>
    </html>
  );
}
