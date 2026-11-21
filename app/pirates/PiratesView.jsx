"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/images/shared/logo_hd.png";
import "@/styles/site.css";

// Client-only: the form restores the saved draft from this device on first render.
const PirateForm = dynamic(() => import("./features/PirateForm"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[60vh] items-center justify-center" aria-busy="true">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-accent-400" />
    </div>
  ),
});

export default function PiratesView() {
  return (
    <div className="snt pirates relative min-h-[100svh] overflow-hidden bg-[#070316] text-white">
      {/* Night sea, the ship drifting in the dark on wide screens */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(110%_60%_at_50%_0%,rgba(123,44,191,0.35),transparent_60%),linear-gradient(180deg,#0a001a_0%,#0b0a24_60%,#06101f_100%)]" />
        <div className="absolute inset-0 opacity-30">
          <Image src="/images/pirates/prpl-bg-sm.webp" alt="" fill priority sizes="100vw" className="object-cover object-bottom" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a001a] via-[#0a001a]/70 to-[#0a001a]/40" />
        <div className="absolute -right-10 top-28 hidden w-[300px] opacity-20 xl:block 2xl:w-[360px]">
          <Image src="/images/pirates/boat.webp" alt="" width={900} height={1095} sizes="360px" className="h-auto w-full" />
        </div>
        <div className="absolute bottom-16 left-10 hidden w-36 opacity-20 xl:block">
          <Image src="/images/pirates/compass.webp" alt="" width={520} height={477} sizes="144px" className="h-auto w-full" />
        </div>
        <div className="pirates-waves absolute inset-x-0 bottom-0 h-40 opacity-50" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-[1200px] items-center justify-between px-5 py-5 md:px-10">
        <Link href="/" aria-label="Skill & Tell, home">
          <Image src={logo} alt="Skill & Tell Scientific Club" priority sizes="140px" className="h-10 w-auto md:h-12" />
        </Link>
        <Link href="/#pirates" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm text-white/80 transition-colors hover:border-accent-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to site
        </Link>
      </header>

      <main className="relative z-10 mx-auto max-w-[860px] px-4 pb-20 pt-4 md:px-6 md:pt-8">
        <PirateForm />
      </main>
    </div>
  );
}
