import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Inter is downloaded at build time and served from our own domain,
// so it works with the font-src 'self' CSP and needs no Google request at runtime.
const inter = Inter({ subsets: ["latin"], display: "swap" });

const title = "DualSpoke | Software built for professionals";
const description =
  "Purpose-built software for professionals with specific workflow problems. One product, one problem, done well.";

export const viewport: Viewport = { themeColor: "#080D22" };
export const metadata: Metadata = {
  metadataBase: new URL("https://www.dualspoke.com"),
  title,
  description,
  openGraph: { title, description, siteName: "DualSpoke", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* inter.className outranks the plain body rule in globals.css; mono labels keep their own font */}
      <body className={inter.className}>{children}</body>
    </html>
  );
}
