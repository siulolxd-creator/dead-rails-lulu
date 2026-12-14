import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dead Rails: lulu's papa vs Lulu",
  description:
    "Interactive 2D Dead Rails werewolf vs Lulu belt-whooping arcade game",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
