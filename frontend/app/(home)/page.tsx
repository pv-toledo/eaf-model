import { MobileCalculateBar } from "@/components/calculate-controls";
import { FurnaceForm } from "@/components/furnace-form";
import { FurnaceSettingsCard } from "@/components/furnace-settings-card";
import Hero from "@/components/hero";
import { InsideFurnaceCard } from "@/components/inside-furnace-card";
import { MixCard } from "@/components/mix-card";
import { SteelCard } from "@/components/steel-card";

export default function Home() {
  return (
    // The gap separates the hero from the steps. The bottom padding keeps the fixed Calculate bar
    // from covering the last card below xl.
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 pb-24 sm:gap-8 xl:pb-0">
      <Hero />
      <FurnaceForm>
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3 xl:items-start">
          {/*
            The furnace comes first in the page, then the steps. From xl it moves to the right and
            stays in view while the taller column of steps scrolls.
          */}
          <div className="min-w-0 xl:sticky xl:top-4 xl:order-last xl:col-span-2">
            <InsideFurnaceCard />
          </div>

          <div className="flex flex-col gap-5">
            <MixCard />
            <SteelCard />
            <FurnaceSettingsCard />
          </div>
        </section>

        <MobileCalculateBar />
      </FurnaceForm>
    </main>
  );
}