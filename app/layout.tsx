import type { Metadata } from "next";
import "./globals.css";
import PrototypeNav from "@/components/PrototypeNav";

export const metadata: Metadata = {
  title: "DevKin Learning Prototype — Ages 4–8 & Ages 9–15",
  description:
    "Interactive prototype showcasing DevKin's Kids Mode (Ages 4–8), Visual Block-Coding Engine, Guided Studio (Ages 9–15), and Guardian Progress Sync.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <PrototypeNav />
        <div className="flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
