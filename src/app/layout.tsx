import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "QuickShow - Movie & Event Booking",
  description: "Book your favorite movies and events with QuickShow",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0A0A0A]">
        <Providers>
          <Navbar user={null} />
          <main className="flex-1 pt-[64px]">{children}</main>
        </Providers>
      </body>
    </html>
  );
}