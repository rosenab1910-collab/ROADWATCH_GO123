import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import ChatBot from "../components/ChatBot";
import Toast from "../components/Toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "RoadWatch",
    template: "%s | RoadWatch",
  },
  description:
    "Track road conditions, budgets, complaints, and emergency response across India with RoadWatch.",
  applicationName: "RoadWatch",
  metadataBase: new URL("https://roadwatch.local"),
  openGraph: {
    title: "RoadWatch",
    description:
      "Track road conditions, budgets, complaints, and emergency response across India with RoadWatch.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-slate-950 text-slate-100`}>
        <div className="relative flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1 pt-20">{children}</main>
          <Toast />
          <ChatBot />
        </div>
      </body>
    </html>
  );
}