import type { Metadata, Viewport } from "next";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}
