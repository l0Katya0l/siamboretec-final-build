import Link from "next/link";
import React from "react";

const portalCards = [
  {
    title: "Technician Portal",
    description: "Handle precheck initiation and field test logging in one focused workspace.",
    href: "/technician",
    cta: "Open Technician Portal",
  },
  {
    title: "Surveyor Portal",
    description: "Plan mobilization schedules, validate GPS, and check booking readiness.",
    href: "/surveyor",
    cta: "Open Surveyor Portal",
  },
  {
    title: "Manager Dashboard",
    description: "Specify materials, monitor budget impact, and approve project reports.",
    href: "/manager",
    cta: "Open Manager Dashboard",
  },
  {
    title: "Storage Management",
    description: "Track stock in/out transactions, monitor inventory, and review movement history.",
    href: "/storage",
    cta: "Open Storage Management",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">SiamBoretec Piling Precheck System</h1>
        <p className="mt-3 max-w-3xl text-slate-500">
          Multi-role prototype for field operations and office coordination. Use the portal cards below to
          simulate role-based access through dedicated routes.
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {portalCards.map((card) => (
          <article
            key={card.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <h2 className="text-lg font-semibold text-slate-900">{card.title}</h2>
            <p className="mt-2 min-h-20 text-sm text-slate-500">{card.description}</p>
            <Link
              href={card.href}
              className="mt-4 inline-flex rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md"
            >
              {card.cta}
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
