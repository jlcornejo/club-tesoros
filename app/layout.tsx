import type { Metadata } from "next";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import AnimatedBackground from "@/components/ui/AnimatedBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: "Club Tesoros - Feria de Pulgas",
  description: "Gestión de ferias de pulgas en Condominio Nueva Toledo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        <Providers>
          <AnimatedBackground />
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
