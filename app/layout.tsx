"use client";

import { authClient } from "@/lib/auth/client";
import { NeonAuthUIProvider, UserButton } from "@neondatabase/auth/react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/sidebar";
import { usePathname } from "next/navigation";
import { ToastProvider } from "@/contexts/toast-context";
import Toast from "@/components/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  // Hide sidebar on home page and auth pages
  const hideSidebar = pathname === "/" || pathname.startsWith("/auth/");

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ToastProvider>
          <NeonAuthUIProvider
            authClient={authClient}
            social={{
              providers: ["google"],
            }}
            redirectTo="/"
            emailOTP
          >
            {!hideSidebar && <Sidebar />}
            <div className={hideSidebar ? "" : "ml-64 p-6"}>{children}</div>
          </NeonAuthUIProvider>
          <Toast />
        </ToastProvider>
      </body>
    </html>
  );
}
