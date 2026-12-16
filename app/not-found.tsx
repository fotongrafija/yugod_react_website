import type { Metadata } from "next";
import NotFoundContent from "@/components/not-found-content";

export const metadata: Metadata = {
  title: "Stranica nije pronađena",
  robots: { index: false, follow: true },
};

export default function RootNotFound() {
  return (
    <main id="glavni-sadrzaj" className="flex min-h-screen flex-col bg-cream">
      <NotFoundContent />
    </main>
  );
}
