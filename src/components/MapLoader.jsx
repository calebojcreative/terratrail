"use client";

import dynamic from "next/dynamic";

const WorldMap = dynamic(() => import("./WorldMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[400px] w-full items-center justify-center rounded-3xl bg-[#E9F5F1]">
      <p className="font-semibold text-[#147D91]">
        Preparing your world map...
      </p>
    </div>
  ),
});

export default function MapLoader() {
  return <WorldMap />;
}
