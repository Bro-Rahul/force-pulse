import type { Metadata } from "next";
import { Alatsi, Instrument_Sans, Source_Code_Pro } from "next/font/google";
import { AuthSessionProvider } from "@/components/common/utility/auth-session-provider";
import { SITE } from "@/constants/site";
import "./globals.css";
import { Toaster } from "react-hot-toast";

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
  weight: "600",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${alatsi.variable} ${instrumentSans.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <head>
        {/* Material Symbols is not available through next/font, so it loads as a stylesheet. */}
        {/* display=block keeps icon ligature names from flashing as text. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font, @next/next/google-font-display */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
        />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-on-surface font-body text-body-md">
        <AuthSessionProvider>
          <Toaster />
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}
