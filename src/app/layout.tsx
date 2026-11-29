import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";
import SiteBack from "@/components/SiteBack";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Apisan Kaneshan | DevOps / AI Integration Engineer",
  description:
    "Portfolio of Apisan Kaneshan, MEng student at the University of Waterloo specializing in AI/ML and business leadership.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable}>
      <body>
        <SiteBack />
        {children}
      </body>
    </html>
  );
}
