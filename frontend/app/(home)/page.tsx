import { FurnaceForm } from "@/components/furnace-form";
import { FurnaceSettingsCard } from "@/components/furnace-settings-card";
import Hero from "@/components/hero";
import { InsideFurnaceCard } from "@/components/inside-furnace-card";
import { MixCard } from "@/components/mix-card";

export default function Home() {
  return (
    <main className="mx-auto flex flex-col gap-5 w-full max-w-7xl xl:gap-8 ">
      <Hero />
      <FurnaceForm>
        <section className="flex flex-col gap-5 xl:flex-row xl:items-start">
          <div className="flex w-full flex-col gap-5 xl:max-w-1/3">
            <FurnaceSettingsCard />
            <MixCard />
          </div>

          <InsideFurnaceCard />
        </section>
      </FurnaceForm>
    </main>
  );
}