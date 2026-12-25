import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const SITE_URL = "https://ai-analytics-platform-theta.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Verified Analytics Intelligence — Your Data. Your Questions. Verified Answers.",
    template: "%s | Verified Analytics Intelligence",
  },
  description:
    "Upload CSV or Excel datasets, run deterministic Python profiling and QA checks, review PII-redacted AI context, and export verified Excel & PDF reports.",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "eW4H9e8kxi_ttb9rNRjuIBTh3ctR-dre9ww7KVndHfU",
  },
  openGraph: {
    title: "Verified Analytics Intelligence",
    description:
      "Your Data. Your Questions. Verified Answers. Deterministic analytics with grounded AI context.",
    url: SITE_URL,
    siteName: "Verified Analytics Intelligence",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Verified Analytics Intelligence",
    description: "Your Data. Your Questions. Verified Answers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#F1F5F9] font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
