import { FurnaceForm } from "@/components/furnace-form";
import { FurnaceSettingsCard } from "@/components/furnace-settings-card";
import Hero from "@/components/hero";
import { MixCard } from "@/components/mix-card";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl ">
      <Hero />
      <FurnaceForm>
        <section className="flex gap-5">
          <div className="flex w-full flex-col gap-5 lg:max-w-1/3">
            <FurnaceSettingsCard />
            <MixCard />
          </div>

          <div className="w-full max-w-2/3 h-10 bg-red-500" />
        </section>

        <div className="mt-5 flex justify-end">
          <Button type="submit" size="lg" className="w-full sm:w-auto">
            Calculate
          </Button>
        </div>
      </FurnaceForm>
    </main>
  );
}