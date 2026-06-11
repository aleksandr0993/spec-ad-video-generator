import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { createClient } from "@/lib/supabase/server";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Spec Ad Video Generator",
  description: "Turn brand descriptions into 30-second AI-generated spec advertisements for social media.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Supabase not configured yet
  }

  return (
    <html lang="en">
      <body className={inter.className}>
        <Header user={user} />
        <main>{children}</main>
      </body>
    </html>
  );
}
