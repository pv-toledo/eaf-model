import { FurnaceForm } from "@/components/furnace-form";
import { FurnaceSettingsCard } from "@/components/furnace-settings-card";
import Hero from "@/components/hero";
import { InsideFurnaceCard } from "@/components/inside-furnace-card";
import { MixCard } from "@/components/mix-card";
import { SteelCard } from "@/components/steel-card";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl ">
      <Hero />
      <FurnaceForm>
        <section className="flex flex-col gap-5 xl:flex-row xl:items-start">
          {/* Below xl the column wrappers disappear, so the cards stack in one list */}
          <div className="contents xl:flex xl:w-1/3 xl:shrink-0 xl:flex-col xl:gap-5">
            <FurnaceSettingsCard />
            <SteelCard />
          </div>

          <div className="contents xl:flex xl:min-w-0 xl:flex-1 xl:flex-col xl:gap-5">
            <InsideFurnaceCard />
            <MixCard />
          </div>
        </section>
      </FurnaceForm>
    </main>
  );
}