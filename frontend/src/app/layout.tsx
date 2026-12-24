import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://verified-analytics.example.com"),
  title: {
    default: "Verified Analytics Intelligence — Your Data. Your Questions. Verified Answers.",
    template: "%s | Verified Analytics Intelligence",
  },
  description:
    "Turn raw CSV and Excel spreadsheets into clean, validated, and actionable insights. Deterministic Python analytics, automated data quality gates, PII-redacted AI explanations, and Excel/PDF reports.",
  openGraph: {
    title: "Verified Analytics Intelligence",
    description:
      "Upload your data. Verify its quality. Understand what it means. Make better decisions.",
    type: "website",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
