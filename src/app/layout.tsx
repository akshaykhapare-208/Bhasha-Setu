import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Noto_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bhasha Setu — Your Voice, Understood Everywhere",
  description:
    "Voice-first multilingual communication assistant bridging Indian regional languages at police stations, hospitals, railway stations, and civic desks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${notoSans.variable}`}>
      <body className="min-h-screen antialiased selection:bg-amber-200 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
