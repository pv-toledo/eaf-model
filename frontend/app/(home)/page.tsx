import { MobileCalculateBar } from "@/components/calculate-controls";
import { FurnaceForm } from "@/components/furnace-form";
import { FurnaceSettingsCard } from "@/components/furnace-settings-card";
import Hero from "@/components/hero";
import { InsideFurnaceCard } from "@/components/inside-furnace-card";
import { MixCard } from "@/components/mix-card";
import { SteelCard } from "@/components/steel-card";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 pb-24 sm:gap-8 xl:pb-0">
      <Hero />
      <FurnaceForm>
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(24rem,1fr)_minmax(0,2fr)] lg:items-start">
          <div className="min-w-0 lg:sticky lg:top-4 lg:order-last">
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