import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <section className="pb-24 pt-36 sm:pt-44">
      <div className="container-x max-w-3xl">
        <p className="eyebrow text-saffron">Legal · updated {updated}</p>
        <h1 className="font-wide mt-5 text-4xl font-extrabold sm:text-5xl">{title}</h1>
        <div className="mt-10 space-y-5 leading-relaxed text-steel [&_a]:text-saffron [&_a]:underline [&_h2]:font-wide [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-paper">
          {children}
        </div>
      </div>
    </section>
  );
}
