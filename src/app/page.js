import Link from "next/link";
import MapLoader from "@/components/MapLoader";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F9F6] text-[#193B46]">
      {/* Navigation */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-12">
        <a href="#" className="text-2xl font-extrabold tracking-tight">
          Terra<span className="text-[#35B6A4]">Trail.</span>
        </a>

        <div className="hidden items-center gap-10 text-sm font-semibold text-[#526D72] md:flex">
          <a href="#discover" className="transition hover:text-[#147D91]">
            Discover
          </a>
          <a href="#features" className="transition hover:text-[#147D91]">
            Features
          </a>
          <a href="#about" className="transition hover:text-[#147D91]">
            About
          </a>
        </div>

        <a
          href="/dashboard"
          className="rounded-full bg-[#147D91] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#106779]"
        >
          Get Started
        </a>
      </nav>

      {/* Hero */}
      <section className="relative px-6 pb-24 pt-20 md:px-12 md:pt-28">
        {/* Decorative background shapes */}
        <div className="absolute -right-24 top-0 h-80 w-80 rounded-full bg-[#35B6A4]/15 blur-3xl" />
        <div className="absolute -left-24 top-40 h-72 w-72 rounded-full bg-[#F5BE55]/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#35B6A4]/20 bg-white px-5 py-2 text-xs font-bold uppercase tracking-widest text-[#147D91] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#35B6A4]" />
            Your personal travel journal
          </div>

          <h1 className="mx-auto max-w-5xl text-5xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl md:text-8xl">
            The world is
            <br />
            <span className="bg-gradient-to-r from-[#147D91] via-[#35B6A4] to-[#80B878] bg-clip-text text-transparent">
              yours to explore.
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-[#71878A] md:text-lg">
            Every destination tells a story. Track your adventures, celebrate
            the places you've discovered, and keep your travel memories alive in
            one beautiful place.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-full bg-[#147D91] px-8 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#106779]"
            >
              Start Exploring →
            </Link>

            <a
              href="#discover"
              className="rounded-full border border-[#D7E4DF] bg-white px-9 py-4 font-bold text-[#193B46] transition hover:bg-[#EAF4EF]"
            >
              Discover TerraTrail
            </a>
          </div>

          <div className="mt-20 flex flex-wrap justify-center gap-4 text-sm font-semibold text-[#71878A]">
            <span>🌍 Explore the world</span>
            <span className="text-[#35B6A4]">•</span>
            <span>📍 Save your destinations</span>
            <span className="text-[#35B6A4]">•</span>
            <span>📸 Preserve your memories</span>
          </div>
        </div>
      </section>

      {/* Interactive World Map */}
      <section id="discover" className="relative px-6 pb-28 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-[2rem] border border-white bg-white p-6 shadow-2xl shadow-[#193B46]/10 md:p-10">
            <div className="mb-8">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#35B6A4]">
                Explore the planet
              </p>

              <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">
                Your world, at a glance.
              </h2>

              <p className="mt-2 text-sm text-[#849497]">
                Explore the world and discover your next destination.
              </p>
            </div>

            <MapLoader />

            <p className="mt-4 text-center text-xs text-[#849497]">
              Map data © OpenStreetMap contributors
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FF8066]">
              More than a map
            </p>

            <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
              Your adventures deserve to be remembered.
            </h2>

            <p className="mt-5 leading-8 text-[#849497]">
              TerraTrail brings your travel experiences together and makes every
              journey worth looking back on.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl bg-[#EAF7F5] p-8">
              <span className="text-4xl">📍</span>
              <h3 className="mt-6 text-xl font-extrabold">Mark your world</h3>
              <p className="mt-3 text-sm leading-7 text-[#71878A]">
                Record countries, cities, and special destinations you've
                explored around the world.
              </p>
            </div>

            <div className="rounded-3xl bg-[#FFF0E9] p-8">
              <span className="text-4xl">📸</span>
              <h3 className="mt-6 text-xl font-extrabold">
                Keep your memories
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#71878A]">
                Save photographs, personal notes, ratings, and unforgettable
                moments from your travels.
              </p>
            </div>

            <div className="rounded-3xl bg-[#FFF6DD] p-8">
              <span className="text-4xl">📊</span>
              <h3 className="mt-6 text-xl font-extrabold">See your progress</h3>
              <p className="mt-3 text-sm leading-7 text-[#71878A]">
                Discover how much of the world you've explored through your
                personal travel statistics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        id="about"
        className="bg-[#193B46] px-6 py-12 text-center text-white md:px-12"
      >
        <h2 className="text-2xl font-extrabold">
          Terra<span className="text-[#35B6A4]">Trail.</span>
        </h2>

        <p className="mt-3 text-sm text-white/60">
          Your world. Your journeys. Your story.
        </p>

        <p className="mt-8 text-xs text-white/40">
          Powered by OJANATECH © 2026 TerraTrail. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
