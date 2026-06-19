import type { Metadata } from "next";
import { plexSans, cormorant } from "@/styles/fonts";
import "../../globals.css";

// Admin is locale-independent (top-level /admin) with its own root <html>,
// kept out of search indexes.
export const metadata: Metadata = {
  title: "Admin — Premium Real Estate",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${plexSans.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
