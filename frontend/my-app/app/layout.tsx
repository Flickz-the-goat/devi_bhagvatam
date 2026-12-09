import type { Metadata } from "next";
import { Crimson_Pro, Lora, Geist_Mono} from "next/font/google";
import "./globals.css";
import Navbar from "@/my_components/Navbar";

const fontSans = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fontMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fontSerif = Lora({
  subsets: ["latin"],
  variable: "--font-serif",
});


export const metadata: Metadata = {
  title: "Ani's Tools",
  description: "Contains all my tools that I need to use for spirituality",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable} antialiased dark `}>
      <Navbar />
        {children}
      </body>
    </html>
  );
}
