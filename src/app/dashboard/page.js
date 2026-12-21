"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import MapLoader from "@/components/MapLoader";

const navigationItems = [
  {
    label: "Overview",
    href: "#overview",
    icon: "📊",
  },
  {
    label: "Destinations",
    href: "/destinations",
    icon: "📍",
  },
  {
    label: "Travel Activity",
    href: "#activity",
    icon: "📈",
  },
  {
    label: "Travel History",
    href: "#history",
    icon: "🧭",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, isGuest, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9F6]">
        <p className="font-semibold text-[#147D91]">
          Preparing your TerraTrail dashboard...
        </p>
      </div>
    );
  }
  return (
    <main className="min-h-screen bg-[#F7F9F6]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E7EFEB] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="text-2xl font-extrabold tracking-tight text-[#147D91]"
          >
            TerraTrail<span className="text-[#FF8066]">.</span>
          </Link>

          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="rounded-full bg-[#F1F6F3] px-5 py-2.5 text-sm font-semibold text-[#526D72] transition hover:bg-[#E4F5F8] hover:text-[#147D91]"
          >
            ← Back to Home
          </a>
        </div>
      </header>

      {/* Mobile Navigation */}
      <nav className="border-b border-[#E7EFEB] bg-white px-4 py-3 md:hidden">
        <div className="flex gap-2 overflow-x-auto">
          {navigationItems.map((item, index) => (
            <a
              key={item.label}
              href={item.href}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                index === 0
                  ? "bg-[#E4F5F8] text-[#147D91]"
                  : "bg-[#F7F9F6] text-[#71878A] hover:bg-[#E4F5F8] hover:text-[#147D91]"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto flex max-w-[1600px]">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#E7EFEB] bg-white px-5 py-8 md:block">
          <p className="mb-5 px-3 text-xs font-bold uppercase tracking-widest text-[#A0AFAD]">
            WORKSPACE
          </p>

          <nav className="space-y-2">
            {navigationItems.map((item, index) => (
              <a
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  index === 0
                    ? "bg-[#E4F5F8] text-[#147D91]"
                    : "text-[#71878A] hover:bg-[#F1F6F3] hover:text-[#147D91]"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-12 rounded-2xl bg-gradient-to-br from-[#147D91] to-[#35B6A4] p-5 text-white">
            <p className="text-sm font-extrabold">Every journey matters.</p>

            <p className="mt-2 text-xs leading-5 text-white/80">
              Keep exploring, collecting memories and discovering new places.
            </p>

            <p className="mt-4 text-2xl">🌍</p>
          </div>
        </aside>

        {/* Main Dashboard */}
        <section className="min-w-0 flex-1 px-5 py-10 md:px-8 lg:px-10">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#35B6A4]">
              YOUR PERSONAL TRAVEL SPACE
            </p>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#193B46] md:text-5xl">
              Your travel dashboard.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#71878A] md:text-base">
              Explore your travel history, track your destinations and keep
              every adventure in one place.
            </p>
          </div>

          <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#147D91] to-[#35B6A4] p-6 text-white shadow-lg">
            <p className="text-xs font-semibold text-white/80">
              YOUR NEXT ADVENTURE
            </p>

            <h2 className="mt-2 text-2xl font-extrabold">Starts here 🌍</h2>

            <p className="mt-2 text-sm text-white/80">
              Your world. Your journeys. Your story.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[#E9F5F1] px-4 py-2 text-sm font-semibold text-[#147D91]">
              {isGuest ? "Guest Account" : user?.email}
            </span>

            <button
              onClick={async () => {
                try {
                  await signOut();
                  router.replace("/auth");
                } catch (error) {
                  console.error("Logout failed:", error.message);
                }
              }}
              className="rounded-full border border-[#147D91] px-4 py-2 text-sm font-semibold text-[#147D91] transition hover:bg-[#E9F5F1]"
            >
              Log Out
            </button>
          </div>

          <div className="rounded-3xl border border-[#E7EFEB] bg-white p-4 shadow-sm md:p-8">
            <div className="mb-8">
              <h2 className="text-xl font-extrabold text-[#193B46]">
                Your travel overview
              </h2>

              <p className="mt-2 text-sm text-[#849497]">
                Your destinations and travel activity at a glance.
              </p>
            </div>

            <MapLoader />
          </div>
        </section>
      </div>

      <footer className="border-t border-[#E7EFEB] bg-white px-6 py-7 text-center">
        <p className="text-sm font-semibold text-[#147D91]">TerraTrail</p>

        <p className="mt-2 text-xs text-[#849497]">
          Your world. Your journeys. Your story.
        </p>
      </footer>
    </main>
  );
}
