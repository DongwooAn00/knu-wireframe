import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FrameFlow | AI 화면설계서",
  description: "AI와 함께 화면설계서를 만들고 편집하는 도구",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
