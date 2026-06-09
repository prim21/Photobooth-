import type { Metadata } from "next";
import { Playfair_Display, Montserrat, Italianno } from "next/font/google";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["100", "200", "300", "400", "500", "600", "700"],
});

const italianno = Italianno({
  subsets: ["latin"],
  variable: "--font-curvy",
  weight: ["400"],
});


export const metadata: Metadata = {
  title: "Photobooth",
  description: "Capture and share your moments",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${playfairDisplay.variable} ${montserrat.variable} ${italianno.variable} font-body antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

