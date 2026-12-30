import type { Metadata } from "next";
import localFont from "next/font/local";
import GlassBackdrop from "@/components/GlassBackdrop";
import SiteHeader from "@/components/SiteHeader";
import SmoothHashScroll from "@/components/SmoothHashScroll";
import "./globals.css";

// 번호·연도·플레이트 인덱스 같은 표 데이터에만 쓰는 고정폭
const plexMono = localFont({
  variable: "--font-plex-mono",
  src: [
    { path: "./fonts/IBMPlexMono-Regular.woff2", weight: "400" },
    { path: "./fonts/IBMPlexMono-Medium.woff2", weight: "500" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://acornriver.work"),
  title: { default: "acornriver 강민혁", template: "%s · acornriver 강민혁" },
  description:
    "미디어 아티스트 acornriver(강민혁)의 작업. 사운드 퍼포먼스, 설치, 영상, 음악, 출판.",
  // 대표 이미지는 app/opengraph-image.jpg
  openGraph: { type: "website", siteName: "acornriver", locale: "ko_KR" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://www.youtube.com" />
        <link rel="preconnect" href="https://i.ytimg.com" />
        <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className={`${plexMono.variable} antialiased`}>
        <a href="#main-content" className="skip-link">본문으로 건너뛰기</a>
        <GlassBackdrop />
        <SmoothHashScroll />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
