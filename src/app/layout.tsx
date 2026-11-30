import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Matlab Kya Tha? — Decode Confusing Chats by Voice",
  description:
    "Speak naturally in Hindi, Hinglish, or English to untangle confusing conversations without overthinking or mind-reading.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,SOFT,WONK,wght@0,9..144,0..100,0..1,400..800;1,9..144,0..100,0..1,400..800&family=Hanken+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans min-h-screen bg-[#FFF8EC] text-[#14281D] selection:bg-[#BFE860] selection:text-[#14281D]">
        {children}
      </body>
    </html>
  );
}
