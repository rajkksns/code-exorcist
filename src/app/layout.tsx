import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Code Exorcist — Gothic Dead-Code & Dependency Reaper | Kiroween 2026",
  description:
    "Interactive Gothic graveyard visualizing zombie npm dependencies, OSV.dev CVE curses, and dead AST code — with 1-click unified .patch exorcisms and native Kiro MCP integration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-obsidian text-parchment selection:bg-eldritch/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
