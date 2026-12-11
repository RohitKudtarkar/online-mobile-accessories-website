// src/pages/AboutPage.jsx
import { Link } from "react-router-dom";
import {
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  Cpu,
  SlidersHorizontal,
  ShoppingBag,
  CheckCircle2,
} from "lucide-react";

const TECH_STACK = [
  "React",
  "Vite",
  "Redux Toolkit",
  "React Router DOM",
  "Tailwind CSS",
  "Lucide React",
];

const ARCHITECTURE_PILLARS = [
  {
    icon: Smartphone,
    badge: "Catalog Engine",
    accent:
      "bg-blue-50 text-blue-600 border-blue-200/80 dark:bg-blue-950/70 dark:text-blue-400 dark:border-blue-800/60 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600",
    glow: "hover:border-blue-500/75 dark:hover:border-blue-400/75 hover:shadow-blue-600/20",
    title: "Mobile Accessory Catalog",
    description:
      "Loads mobile accessories from the DummyJSON API with a local fallback list, category mapping, search, rating/price filters, and stock badges.",
  },
  {
    icon: Layers,
    badge: "Role Portals",
    accent:
      "bg-cyan-50 text-cyan-600 border-cyan-200/80 dark:bg-cyan-950/70 dark:text-cyan-400 dark:border-cyan-800/60 group-hover:bg-cyan-600 group-hover:text-white group-hover:border-cyan-600",
    glow: "hover:border-cyan-500/75 dark:hover:border-cyan-400/75 hover:shadow-cyan-500/20",
    title: "Direct Customer & Admin Views",
    description:
      "Switch straight into Customer or Admin dashboards anytime to test orders, wishlist items, addresses, coupons, and catalog edits.",
  },
  {
    icon: ShieldCheck,
    badge: "Client Persistence",
    accent:
      "bg-indigo-50 text-indigo-600 border-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-400 dark:border-indigo-800/60 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600",
    glow: "hover:border-indigo-500/75 dark:hover:border-indigo-400/75 hover:shadow-indigo-500/20",
    title: "Local Portfolio Demo",
    description:
      "All orders, coupons, and edits persist in browser localStorage with no backend server, database, or real payment gateway.",
  },
];

const STOREFRONT_HIGHLIGHTS = [
  {
    icon: SlidersHorizontal,
    label: "Live Spec Filtering & Side-by-Side Comparison",
  },
  {
    icon: ShoppingBag,
    label: "Slide-Over Cart with Instant Promo Code Math",
  },
  {
    icon: CheckCircle2,
    label: "Persistent Wishlist, Orders & Role Switching",
  },
];

export default function AboutPage() {
  return (
    <div className="perspective-1400 pb-14">
      {/* Top Hero Banner Matching Accessories Page Layout */}
      <section className="relative min-h-[360px] sm:min-h-[400px] bg-slate-900 text-white pt-28 sm:pt-32 pb-14 sm:pb-16 flex items-end overflow-hidden">
        <img
          src="/images/Image-5.png"
          alt="White wireless headphones floating over glowing blue sound waves"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-90 animate-ken-burns"
        />

        {/* Balanced Scrim for Crisp Typography & Clear Headphone Showcase */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/50 to-slate-900/20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/40" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            <span className="animate-fade-up inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-blue-300/45 bg-blue-600/30 hover:bg-blue-600/45 hover:border-blue-200/80 text-blue-100 text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-md shadow-md hover:shadow-xl hover:shadow-blue-500/35 hover:-translate-y-1 hover:scale-105 transition-all duration-200 cursor-default">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>About the Storefront</span>
            </span>

            <h1 className="animate-rise-hero text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-xs hover:-translate-y-0.5 transition-transform duration-200">
              Online Mobile Accessories{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-200">
                Website
              </span>
            </h1>

            <p className="animate-fade-up-delay-1 text-xs sm:text-sm lg:text-base text-slate-200 leading-relaxed">
              Built with React, Vite, Redux Toolkit, React Router DOM, Tailwind
              CSS, and Lucide React as a responsive electronics storefront
              showcase. It combines catalog filtering, product comparison, cart
              and simulated checkout flows, and direct Customer and Admin
              dashboards.
            </p>
          </div>

          <div className="animate-fade-up-delay-2 flex flex-wrap items-center gap-3">
            <Link
              to="/products"
              className="btn-3d group/btn inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold"
            >
              <span>Browse Accessories</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </Link>
            <Link
              to="/contact"
              className="group/sec inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/25 bg-slate-950/65 hover:bg-slate-900 hover:border-cyan-300/70 text-sm font-bold text-white backdrop-blur-md shadow-lg hover:shadow-xl hover:shadow-cyan-500/20 hover:-translate-y-1 active:scale-95 transition-all duration-200"
            >
              <span>Contact Page</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/sec:translate-x-0.5 group-hover/sec:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Below Hero */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative z-20 space-y-10">
        {/* Stack & Key Capabilities Card */}
        <section className="animate-fade-up card-3d group/hero relative rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/70 dark:hover:border-blue-400/70 bg-white dark:bg-slate-900/95 p-6 sm:p-8 shadow-sm hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/20 transition-all duration-300 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-blue-500/8 dark:bg-blue-500/15 group-hover/hero:bg-blue-500/15 transition-colors duration-500 blur-3xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-300/80 dark:border-blue-700/70 bg-blue-50/80 dark:bg-blue-950/50 hover:border-blue-500 hover:shadow-md hover:shadow-blue-600/20 hover:-translate-y-0.5 hover:scale-105 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-300 transition-all duration-200 cursor-default">
                <Cpu className="w-3.5 h-3.5" />
                <span>Architecture & Stack</span>
              </span>

              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                Modern Frontend Engineering
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Structured with predictable Redux state, responsive Tailwind
                utilities, and interactive 3D motion across storefront views.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2">
                {TECH_STACK.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-full border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/70 hover:border-blue-400 dark:hover:border-blue-400 hover:bg-blue-50/80 dark:hover:bg-blue-950/50 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-300 shadow-2xs hover:shadow-md hover:shadow-blue-600/15 hover:-translate-y-0.5 transition-all duration-200 cursor-default"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Right-Side Key Capabilities Card */}
            <div className="card-3d lg:w-80 shrink-0 rounded-2xl border border-blue-200/80 dark:border-blue-800/60 bg-gradient-to-b from-blue-50/80 via-white to-slate-50/90 dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-900/95 p-5 shadow-xs hover:-translate-y-1.5 hover:shadow-xl hover:shadow-blue-600/20 transition-all duration-300 space-y-3.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-300/80 dark:border-blue-700/70 bg-white dark:bg-slate-800 hover:border-blue-500 hover:bg-blue-50/80 dark:hover:bg-blue-950/60 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-300 shadow-2xs hover:shadow-md hover:shadow-blue-600/20 hover:-translate-y-0.5 hover:scale-105 transition-all duration-200 cursor-default">
                Key Capabilities
              </span>
              <div className="space-y-2.5">
                {STOREFRONT_HIGHLIGHTS.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-800/50 hover:border-blue-400/70 hover:shadow-md hover:shadow-blue-600/10 hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <IconComponent className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Three Architecture Pillars Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ARCHITECTURE_PILLARS.map((pillar, index) => {
            const IconComponent = pillar.icon;
            return (
              <div
                key={pillar.title}
                style={{ animationDelay: `${index * 90}ms` }}
                className={`animate-fade-up card-3d group rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/95 p-6 sm:p-7 shadow-sm hover:-translate-y-2 hover:shadow-2xl ${pillar.glow} transition-all duration-300 flex flex-col justify-between space-y-4`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center shadow-2xs group-hover:scale-105 group-hover:shadow-md transition-all duration-200 ${pillar.accent}`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </span>
                    <span className="px-3 py-1 rounded-full border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shadow-2xs group-hover:border-blue-400/80 group-hover:bg-blue-50/80 dark:group-hover:bg-blue-950/60 group-hover:text-blue-600 dark:group-hover:text-blue-300 group-hover:shadow-md group-hover:shadow-blue-600/20 group-hover:-translate-y-0.5 group-hover:scale-105 transition-all duration-200 cursor-default">
                      {pillar.badge}
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {pillar.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}