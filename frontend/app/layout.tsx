import type { Metadata } from "next";
import { Alatsi, Instrument_Sans, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/common/components/providers/ToastProvider";
import { SessionProvider } from "@/common/components/providers/SessionProvider";

const alatsi = Alatsi({
  variable: "--font-alatsi",
  weight: "400",
  subsets: ["latin"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Force Pulse",
  description: "Organise multi-sport tournaments and run live player auctions.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${alatsi.variable} ${instrumentSans.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SessionProvider>
          {children}
          <ToastProvider />
        </SessionProvider>
      </body>
    </html>
  );
}
