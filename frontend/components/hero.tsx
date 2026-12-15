export default function Hero() {
    return (
        <section className="flex flex-col gap-3 xl:gap-5">
            <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                See where every tonne goes
            </h1>
            <p className="max-w-4xl text-base text-pretty text-foreground-soft sm:text-lg">
                Set up the furnace, choose a scrap mix and follow the charge into liquid steel
                and slag. The mass balance shows what goes in, what comes out and where it ends up.
            </p>
        </section>
    )
}