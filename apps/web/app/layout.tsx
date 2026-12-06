import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arya OS - Free-First Personal AI Operating System",
  description: "Locally running personal AI operating system with tasks, memory, and local Ollama integration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-slate-950 text-slate-100 min-height-screen">
        {children}
      </body>
    </html>
  );
}
