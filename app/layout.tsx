import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "TaskStream — Finance, Data & Automation Agency",
  description:
    "TaskStream is a full-stack operations agency. We build financial models, automate workflows, and turn messy data into decisions — for founders and finance teams.",
  keywords: [
    "finance agency", "FP&A", "financial modeling", "automation agency",
    "Power BI", "data dashboards", "Upwork agency", "TaskStream",
  ],
  openGraph: {
    title: "TaskStream — Finance, Data & Automation Agency",
    description:
      "Financial modeling, data dashboards, and workflow automation for founders and finance teams.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
