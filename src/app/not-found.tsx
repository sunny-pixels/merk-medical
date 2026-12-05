import Link from "next/link";
import { SearchX } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-white">
        <div className="container-page flex h-16 items-center">
          <Logo />
        </div>
      </header>
      <div className="container-page flex flex-col items-center py-24 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <SearchX className="size-7" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold">Page not found</h1>
        <p className="mt-2 max-w-sm text-subtle">The page you’re looking for doesn’t exist. Try searching the medicine catalogue instead.</p>
        <div className="mt-6 flex gap-3">
          <Link href="/medicines" className="inline-flex h-11 items-center rounded-lg bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-700">
            Browse medicines
          </Link>
          <Link href="/" className="inline-flex h-11 items-center rounded-lg border border-line bg-white px-5 text-sm font-semibold text-navy hover:bg-canvas">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
