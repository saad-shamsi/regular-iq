import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "RegularIQ — Compliance Management for Small Business",
    template: "%s | RegularIQ",
  },
  description:
    "RegularIQ helps small businesses stay compliant with government regulations. Get a personalised checklist, automated deadline alerts, and a document vault — all in plain English.",
  keywords: [
    "compliance management",
    "small business",
    "restaurant compliance",
    "regulation tracker",
    "licence renewal",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn(inter.variable)} suppressHydrationWarning>
      <body className="antialiased">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
