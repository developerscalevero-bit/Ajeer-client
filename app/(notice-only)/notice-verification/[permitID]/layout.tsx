import Footer from "@/app/shared/Footer";
import Navbar from "@/app/shared/Navbar";
import VirtualAssistant from "@/app/component/VirtualAssistant";
import type { ReactNode } from "react";

export const instant = false;

export default function VerificationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div dir="ltr" className="flex min-h-screen flex-col bg-[#f3f5f6] text-slate-900">
      <Navbar />
      <main className="min-w-0 flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
        <Footer />
      </footer>
      <VirtualAssistant />
    </div>
  );
}
