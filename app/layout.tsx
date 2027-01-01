import type React from "react";
import type { Metadata, Viewport } from "next";
import { Courier_Prime } from "next/font/google";
import "./globals.css";

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-courier-prime",
});

export const metadata: Metadata = {
  title: {
    default: "Mushraf Parwej",
    template: "%s | Mushraf Parwej",
  },
  description:
    "Full-stack engineer building production-grade tools across Web3, AI, and cloud-native ecosystems.",
  keywords: [
    "Mushraf Parwej",
    "Full-stack Developer",
    "Software Engineer",
    "React",
    "Next.js",
    "Go",
    "TypeScript",
    "AI",
    "Web3",
  ],
  authors: [{ name: "Mushraf Parwej" }],
  creator: "Mushraf Parwej",
  metadataBase: new URL("https://musharraf.codes"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://musharraf.codes",
    title: "Mushraf Parwej",
    description:
      "Full-stack engineer building production-grade tools across Web3, AI, and cloud-native ecosystems.",
    siteName: "Mushraf Parwej Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mushraf Parwej",
    description:
      "Full-stack engineer building production-grade tools across Web3, AI, and cloud-native ecosystems.",
    creator: "@musharafparwej",
  },
  icons: {
    icon: "/avatar.jpg",
    shortcut: "/avatar.jpg",
    apple: "/avatar.jpg",
  },
  generator: "Mushraf-parwej",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

import { StructuredData } from "@/components/structured-data";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <StructuredData />
      </head>
      <body className={`${courierPrime.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
