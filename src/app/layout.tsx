import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import AIChatWidget from "@/components/support/AIChatWidget";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "YouthConnect - Discover Young Canadian Talent",
  description: "Connect with Canada's next generation of innovators, creators, and problem-solvers. Find exceptional youth talent for internships, projects, and future opportunities.",
  keywords: "youth talent, Canadian talent, internships, young professionals, Gen Z talent, student talent",
  openGraph: {
    title: "YouthConnect - Discover Young Canadian Talent",
    description: "Canada's premier platform for connecting young talent with opportunities",
    url: "https://youthconnect.ca",
    siteName: "YouthConnect",
    images: [
      {
        url: "https://youthconnect.ca/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "YouthConnect - Discover Young Canadian Talent",
    description: "Canada's premier platform for connecting young talent with opportunities",
    images: ["https://youthconnect.ca/twitter-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-inter antialiased`}>
        <AuthProvider>
          {children}
          <AIChatWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
