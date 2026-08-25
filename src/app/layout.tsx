import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Continuous Work Journal — Personal Continuous Work Memory",
  description: "Personal continuous work journal app tracking sessions, daily reports, weekly workspaces, and AI issue discussions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="antialiased bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
