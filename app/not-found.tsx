import Link from "next/link";
import { Mark } from "@/components/Logo";

export default function NotFound() {
  return (
    <section className="grid min-h-[80vh] place-items-center px-4 pt-24 text-center">
      <div>
        <Mark className="mx-auto h-16 w-auto" />
        <p className="eyebrow mt-10 text-saffron">Error 404 · off course</p>
        <h1 className="font-wide mt-4 text-4xl font-extrabold sm:text-6xl">This page didn&apos;t make the flight.</h1>
        <p className="mx-auto mt-4 max-w-md text-steel">The page may have moved. The catalogue and RFQ desk are still here.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="rounded-full bg-saffron px-6 py-3 text-sm font-semibold text-ink">Home</Link>
          <Link href="/consumables" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold">Catalogue</Link>
        </div>
      </div>
    </section>
  );
}
