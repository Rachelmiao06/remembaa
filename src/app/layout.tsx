import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "./fonts.css";
import "./globals.css";
import { PenFilterDefs } from "@/components/ui/PenFilterDefs";
import { Phone } from "@/native/Phone";
import { Installed } from "@/push/Installed";

export const metadata: Metadata = {
  title: { default: "记得咩？", template: "%s · 记得咩？" },
  description: "记得吃，也记得有人惦记你。",
  icons: { apple: "/assets/icons/icon-180.png" },
  appleWebApp: { capable: true, title: "记得咩？", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
  /* The design is black ink on white paper. Without this, Safari may recolour it in dark mode. */
  colorScheme: "light",
};

/* The two faces of the first screen: all body text, and the date. The other two come when they are used. */
const FIRST = ["/fonts/resource-han-rounded/ResourceHanRoundedCN-Regular.subset.woff2", "/fonts/fraunces/Fraunces-VF.latin.woff2"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  FIRST.forEach((href) => preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" }));
  return (
    <html lang="zh-CN" className="h-full">
      <body className="min-h-full max-[430px]:bg-surface!"><PenFilterDefs />
        <Installed>{children}</Installed><Phone /></body>
    </html>
  );
}
