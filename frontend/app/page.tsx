import { ChevronRight, Minus, Plus } from "lucide-react";

import { FurnaceDemo } from "@/components/furnace-demo";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

/* Página de verificação do tema. Cada seção diz o que você deve ver.
   Não use dark: aqui, o tema é só claro. */

function Section({
  title,
  expect,
  children,
}: {
  title: string;
  expect: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
        <p className="text-sm text-muted-foreground">Esperado: {expect}</p>
      </div>
      {children}
    </section>
  );
}

function Swatch({ name, className }: { name: string; className: string }) {
  return (
    <div
      className={`flex h-20 flex-col justify-end rounded-lg p-3 text-xs font-semibold ${className}`}
    >
      <span className="font-mono">{name}</span>
    </div>
  );
}

const semantic = [
  { name: "background", className: "bg-background text-foreground border" },
  { name: "foreground", className: "bg-foreground text-background" },
  { name: "card", className: "bg-card text-card-foreground border" },
  { name: "popover", className: "bg-popover text-popover-foreground border" },
  { name: "primary", className: "bg-primary text-primary-foreground" },
  { name: "secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "muted", className: "bg-muted text-muted-foreground" },
  { name: "accent", className: "bg-accent text-accent-foreground" },
  { name: "destructive", className: "bg-destructive text-white" },
  { name: "border", className: "bg-border text-foreground" },
  { name: "input", className: "bg-input text-foreground" },
  { name: "ring", className: "bg-ring text-white" },
];

const extras = [
  { name: "highlight", className: "bg-highlight text-highlight-foreground" },
  { name: "warning", className: "bg-warning text-warning-foreground" },
  { name: "success", className: "bg-success text-success-foreground" },
  { name: "foreground-soft", className: "bg-card text-foreground-soft border" },
];

const materials = [
  { name: "chart-1  Heavy melting scrap", className: "bg-chart-1 text-white" },
  { name: "chart-2  Shredded scrap", className: "bg-chart-2 text-white" },
  { name: "chart-3  Busheling", className: "bg-chart-3 text-foreground" },
  { name: "chart-4  Solid pig iron", className: "bg-chart-4 text-foreground" },
  { name: "chart-5  Cast iron scrap", className: "bg-chart-5 text-foreground" },
];

const flows = [
  { name: "flow-scrap", className: "bg-flow-scrap" },
  { name: "flow-lime", className: "bg-flow-lime" },
  { name: "flow-oxygen", className: "bg-flow-oxygen" },
  { name: "flow-carbon", className: "bg-flow-carbon" },
  { name: "flow-steel", className: "bg-flow-steel" },
  { name: "flow-slag", className: "bg-flow-slag" },
  { name: "flow-electricity", className: "bg-flow-electricity" },
];

const furnace = [
  { name: "furnace-shell", className: "bg-furnace-shell text-foreground border" },
  { name: "furnace-line", className: "bg-furnace-line text-white" },
  { name: "furnace-inside", className: "bg-furnace-inside text-white" },
  { name: "furnace-inside-edge", className: "bg-furnace-inside-edge text-white" },
  { name: "furnace-chamber", className: "bg-furnace-chamber text-white" },
  { name: "furnace-electrode", className: "bg-furnace-electrode text-white" },
  { name: "furnace-bath-glow", className: "bg-furnace-bath-glow text-foreground" },
];

const glowGradient =
  "linear-gradient(to bottom, var(--furnace-glow-1), var(--furnace-glow-2), var(--furnace-glow-3), var(--furnace-glow-4), var(--furnace-glow-5))";

const massFlows = { scrap: 120.0, lime: 7.0, oxygen: 3.7, carbon: 1.0, steel: 106.6, slag: 15.1 };
const energyFlows = { electricity: 36.9, ironOxidation: 4.0, carbonBurning: 4.6, smpOxidation: 3.3, steel: 40.9, slag: 8.0 };

export default function Home() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-12 sm:px-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-extrabold tracking-tight">
          EAF Optimizer: verificação do tema
        </h1>
        <p className="max-w-2xl text-lg text-foreground-soft">
          Se esta página estiver igual ao protótipo, o tema, as fontes e os
          componentes do shadcn estão todos aplicados.
        </p>
      </header>

      {/* <Section
        title="9. Diagrama do forno"
        expect="forno com eletrodos em brasa, entradas à esquerda, escória à direita e aço saindo pelo EBT; a visão de energia troca as setas e traz a eletricidade por cima."
      >
        <Card>
          <CardContent>
            <FurnaceDiagram  view="mass" flows={massFlows} />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <FurnaceDiagram view="energy" flows={energyFlows} />
          </CardContent>
        </Card>
      </Section> */}

      <FurnaceDemo />

      <Section
        title="1. Fontes"
        expect="títulos e texto em Manrope (G redondo, formas geométricas); números em JetBrains Mono (zero com risco, largura fixa). Nada em Arial ou Geist."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardContent className="flex flex-col gap-1">
              <p className="font-sans font-normal">Manrope 400: Liquid steel</p>
              <p className="font-sans font-medium">Manrope 500: Liquid steel</p>
              <p className="font-sans font-semibold">Manrope 600: Liquid steel</p>
              <p className="font-sans font-bold">Manrope 700: Liquid steel</p>
              <p className="font-sans font-extrabold">Manrope 800: Liquid steel</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex flex-col gap-1 font-mono">
              <p className="font-medium">JetBrains Mono 500: 106.6 t</p>
              <p className="font-semibold">JetBrains Mono 600: 0123456789</p>
              <p className="font-semibold">346 kWh · 88.8% · 1600 °C</p>
            </CardContent>
          </Card>
        </div>
      </Section>

      <Section
        title="2. Cores semânticas do shadcn"
        expect="fundo cinza-azulado claro, cards brancos, primary azul-marinho, secondary e accent cinza muito claro, destructive vermelho. Todos os textos legíveis."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {semantic.map((s) => (
            <Swatch key={s.name} {...s} />
          ))}
        </div>
      </Section>

      <Section
        title="3. Cores extras e contraste de texto"
        expect="highlight âmbar com texto azul-marinho, warning creme com texto marrom, success verde-claro com texto verde-escuro. Os textos devem ler sem esforço."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {extras.map((s) => (
            <Swatch key={s.name} {...s} />
          ))}
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-lg bg-background px-3 py-2 text-muted-foreground border">
            text-muted-foreground sobre background
          </span>
          <span className="rounded-lg bg-muted px-3 py-2 text-muted-foreground">
            text-muted-foreground sobre muted
          </span>
          <span className="rounded-lg bg-primary px-3 py-2 text-primary-foreground">
            primary-foreground sobre primary
          </span>
        </div>
      </Section>

      <Section
        title="4. Materiais da carga"
        expect="azul-marinho, azul médio, âmbar, azul-acinzentado claro, cinza-azulado muito claro, nessa ordem."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {materials.map((s) => (
            <Swatch key={s.name} {...s} />
          ))}
        </div>
      </Section>

      <Section
        title="5. Cores das setas do diagrama"
        expect="sete barras: marinho, cinza-azulado, azul médio, ardósia, âmbar, cinza-azulado claro e laranja-queimado (eletricidade)."
      >
        <div className="flex flex-col gap-3">
          {flows.map((f) => (
            <div key={f.name} className="flex items-center gap-3">
              <span className="w-40 font-mono text-sm">{f.name}</span>
              <div className={`h-3 flex-1 rounded-full ${f.className}`} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="6. Cores do desenho do forno"
        expect="carcaça cinza muito claro com borda, interior escuro, câmara quase preta, eletrodos escuros e um degradê vermelho→laranja→amarelo→creme nos três eletrodos."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {furnace.map((s) => (
            <Swatch key={s.name} {...s} />
          ))}
        </div>
        <div className="flex items-end gap-6">
          <div className="flex gap-1.5 rounded-lg bg-furnace-inside p-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-44 w-6 rounded-sm"
                style={{ background: glowGradient }}
              />
            ))}
          </div>
          <p className="max-w-xs text-sm text-foreground-soft">
            Os cinco tons do degradê, de cima para baixo, como nos eletrodos
            do diagrama.
          </p>
        </div>
      </Section>

      <Section
        title="7. Componentes do shadcn"
        expect="botão principal azul-marinho, secundário cinza claro, outline com borda, destructive vermelho; badges arredondados; foco do teclado com anel azul (aperte Tab)."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button>Calculate</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button className="bg-highlight text-highlight-foreground hover:bg-highlight/90">
            Highlight
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge className="bg-warning text-warning-foreground">
            10.1 t not accounted for
          </Badge>
          <Badge className="bg-success text-success-foreground">
            Balanced
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <ToggleGroup
            defaultValue={["mass"]}
            variant="outline"
            aria-label="Balance type"
          >
            <ToggleGroupItem value="mass">Mass balance</ToggleGroupItem>
            <ToggleGroupItem value="energy">Energy balance</ToggleGroupItem>
          </ToggleGroup>
          <div className="flex w-64 flex-col gap-1">
            <div className="flex justify-between text-sm font-semibold">
              <span>Basket</span>
              <span className="font-mono">120 / 150 t</span>
            </div>
            <Progress value={80} className="bg-muted" />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Furnace settings</CardTitle>
              <CardDescription>Optional. Defaults are typical values.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-2 border-t py-2.5">
                <div className="flex flex-col leading-tight">
                  <span className="text-[15px] font-bold">Tap temperature</span>
                  <span className="text-xs text-muted-foreground">
                    Hotter steel needs more energy
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-11 rounded-xl"
                    aria-label="Decrease tap temperature by 10 degrees"
                  >
                    <Minus />
                  </Button>
                  <output className="min-w-22 text-center font-mono text-[15px] font-semibold">
                    1600 °C
                  </output>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-11 rounded-xl"
                    aria-label="Increase tap temperature by 10 degrees"
                  >
                    <Plus />
                  </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Calculate</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Inside the furnace</CardTitle>
              <CardDescription>
                Every tonne that goes in ends up in the steel, the slag or the gas.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-background px-3.5 py-2.5">
                  <div className="font-mono text-2xl font-semibold">106.6 t</div>
                  <div className="text-xs text-muted-foreground">liquid steel</div>
                </div>
                <div className="rounded-xl bg-background px-3.5 py-2.5">
                  <div className="font-mono text-2xl font-semibold">88.8%</div>
                  <div className="text-xs text-muted-foreground">metallic yield</div>
                </div>
              </div>
              <Collapsible>
                <CollapsibleTrigger
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "group -ml-2.5 h-11 gap-2 font-bold",
                  )}
                >
                  <ChevronRight className="size-4 transition-transform group-data-[panel-open]:rotate-90 group-data-[state=open]:rotate-90" />
                  How we calculate this
                </CollapsibleTrigger>
                <CollapsibleContent className="text-sm text-foreground-soft">
                  These are teaching values, not plant data.
                </CollapsibleContent>
              </Collapsible>
            </CardContent>
          </Card>
        </div>
      </Section>

      <Section
        title="8. Raios das bordas"
        expect="cantos cada vez mais arredondados da esquerda para a direita."
      >
        <div className="flex flex-wrap gap-4 text-xs font-mono">
          {[
            ["sm", "rounded-sm"],
            ["md", "rounded-md"],
            ["lg", "rounded-lg"],
            ["xl", "rounded-xl"],
            ["2xl", "rounded-2xl"],
            ["full", "rounded-full"],
          ].map(([n, c]) => (
            <div key={n} className="flex flex-col items-center gap-1">
              <div className={`size-16 border-2 border-primary bg-secondary ${c}`} />
              {n}
            </div>
          ))}
        </div>
      </Section>
    </main>
  );
}