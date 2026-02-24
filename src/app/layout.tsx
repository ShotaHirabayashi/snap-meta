import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SnapMeta - OGPメタタグジェネレーター & プレビューツール",
    template: "%s | SnapMeta",
  },
  description:
    "WebサイトのOGPメタタグをビジュアルプレビュー付きで生成。Twitter/X、Facebook、LinkedIn、Slackなど主要プラットフォームの表示を事前に確認し、コードをワンクリックコピー。",
  keywords: [
    "OGP ジェネレーター",
    "メタタグ テスト ツール",
    "Twitterカード プレビュー",
    "OGP 確認 ツール",
    "meta tag generator",
    "open graph preview",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}
      >
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
