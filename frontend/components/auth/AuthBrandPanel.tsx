"use client";

import Image from "next/image";
import Logo from "@/assets/logo.png"

export default function AuthBrandPanel() {
  return (
    <section className="relative flex min-h-85 flex-col overflow-hidden bg-[#e9edf0] p-7 sm:p-10 lg:min-h-172.5 lg:p-12">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(255,255,255,0.95),transparent_55%),radial-gradient(ellipse_at_80%_50%,rgba(224,210,196,0.6),transparent_55%),linear-gradient(150deg,#e5ebef,#f2e9e1_55%,#b9c8d0)]" />

      <div className="relative z-10 flex items-center gap-2">
        <div>
          {/* Keep your logo at public/assets/logo.png */}
          <Image
            src={Logo}
            alt="Logo"
            height={30}
            priority
            className="h-full w-full object-contain"
          />
        </div>
      </div>

      <div className="relative z-10 mt-12 max-w-md sm:mt-16 lg:mt-24">
        <p className="mb-4 text-[11px] font-medium tracking-[0.3em] text-gray-500">
          WRITE · SHARE · GROW
        </p>

        <h1 className="text-4xl font-medium leading-[1.13] tracking-[-0.045em] text-[#171717] sm:text-5xl">
          Better Ideas
          <br />
          Through Writing
        </h1>

        <p className="mt-5 max-w-sm text-sm leading-7 text-gray-600 sm:text-base">
          Join our community of writers, creators and curious minds. Share
          your thoughts, discover new perspectives, and be part of something
          great.
        </p>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-[#343b40]/50 via-[#7d8b91]/15 to-transparent sm:h-64" />

      <div className="relative z-10 mt-auto pt-12">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-3">
            {["A", "J", "M"].map((initial, index) => (
              <div
                key={initial}
                className={`flex size-10 items-center justify-center rounded-full border-2 border-white text-sm font-medium text-white ${
                  ["bg-[#657b86]", "bg-[#9b8276]", "bg-[#535f68]"][index]
                }`}
              >
                {initial}
              </div>
            ))}
          </div>

          <div className="text-sm leading-5 text-gray-700">
            <p className="font-medium">A community of thinkers</p>
            <p className="text-gray-500">Read, write, and grow together.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
