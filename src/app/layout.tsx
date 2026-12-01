import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { AppShell } from "@/components/AppShell";
import { ToastProvider } from "@/components/Toaster";

export const metadata: Metadata = {
  title: "ClubHop — players club deals around Reno–Tahoe",
  description: "Sign-up offers from players clubs in Reno, Sparks, Carson City, Lake Tahoe and Fallon. Prototype with sample data.",
  applicationName: "ClubHop",
  appleWebApp: { capable: true, title: "ClubHop", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <AppProvider>
            <AppShell>{children}</AppShell>
          </AppProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
