import type { Metadata } from "next";
import { FlowgladProvider } from '@flowglad/react';
import "./globals.css";

export const metadata: Metadata = {
  title: "DNEA - Dynamic Negotiation Escrow Agent",
  description: "Secure high-value exchanges with natural language. Three-party escrow protection for NFTs, assets, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <FlowgladProvider loadBilling={true}>
          {children}
        </FlowgladProvider>
      </body>
    </html>
  );
}
