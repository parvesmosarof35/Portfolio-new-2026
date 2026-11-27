import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../context/ThemeContext";
import { ReduxProvider } from "../context/ReduxProvider";
import ScrollToTop from "../components/ScrollToTop";
import { Toaster } from "react-hot-toast";

import { getProfile } from "../lib/getPublicData";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata() {
  try {
    const profile = await getProfile();
    return {
      title: `${profile?.name || "Portfolio"} | Full-Stack Developer`,
      description:
        profile?.shortBio ||
        profile?.aboutMe ||
        "Dynamic professional developer portfolio showcasing full-stack capabilities, premium admin dashboards, and custom backend systems.",
      icons: {
        icon: "/icon.png",
        apple: "/icon.png",
      },
    };
  } catch (error) {
    console.error("Error fetching metadata:", error);
  }

  return {
    title: "Portfolio | Full-Stack Developer",
    description:
      "Dynamic professional developer portfolio showcasing full-stack capabilities, premium admin dashboards, and custom backend systems.",
    icons: {
      icon: "/icon.png",
      apple: "/icon.png",
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ReduxProvider>
          <ThemeProvider>
            {children}
            <Toaster position="top-right" reverseOrder={false} />
            <ScrollToTop />
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
