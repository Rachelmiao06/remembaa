import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PenFilterDefs } from "@/components/ui/PenFilterDefs";

export const metadata: Metadata = {
  title: "保健品小管家（原型）",
  description: "把在吃的拍给我看，我帮你排进一天里。",
  appleWebApp: { capable: true, title: "小管家", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className="min-h-full"><PenFilterDefs />
        {children}</body>
    </html>
  );
}
