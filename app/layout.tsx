import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  description:
    "TrustPort — the origin of TrustFi. A reconstructed historical archive (June–October 2025): recovered images and documents. Not a working app; the original TrustPort source code does not survive.",
  title: "TrustPort · The Origin 2025 — Historical Archive",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
