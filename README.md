# EAF Model

Mass balance of the primary refining in an electric arc furnace (EAF), served as a REST API and used by a web interface that draws the furnace and its inputs and outputs.

Given a metallic charge (scrap, pig iron, DRI/HBI), a target steel composition at tapping and a few slag and process parameters, the model returns the liquid steel mass and composition, the slag mass and composition, the quicklime additions, the CO and CO₂ formed and the oxygen volume required by the refining.

The first release is educational: the user builds a charge and sees where each tonne goes. An energy balance and a charge cost optimizer are planned (see [Roadmap](#roadmap)).

## Repository layout

```
backend/    Python package `eaf_model` (domain model and data files) and the FastAPI app (`api`)
frontend/   Next.js application
```

## Model

All masses are in tonnes (t) or kilograms (kg), compositions in wt.%, gas volumes in Nm³.

### 1. Charge

For each material *i* with charged mass *m<sub>i</sub>*, metallic yield *y<sub>i</sub>* and composition *w<sub>ij</sub>*:

- Element *j* (Fe, C, Si, Mn, P, S) in the bath: `Σ m_i · y_i/100 · w_ij/100`.
- Oxides (CaO, SiO₂, Al₂O₃, MgO, FeO) go to the slag on the as-charged mass, without the yield: `Σ m_i · w_ik/100`.
- Electrode carbon pick-up: `m_C,el = e · m_steel,0`, with `e` in kg/t of liquid steel and `m_steel,0` the liquid steel from the charge before the pick-up. This carbon is added to the bath carbon and oxidized together with the other elements.

### 2. Refining targets

For each element in the steel composition limits, the aim is the mid-range `(min + max)/2`, or the maximum when there is no minimum. The target mass is the aim times the steel mass, and the mass to oxidize is `max(charged − target, 0)`. A maximum is required for every element.

### 3. Oxidation by injected oxygen

The oxygen is supplied only by the lance. Each reaction is stoichiometric.

| Element | Oxide | Reaction |
|---|---|---|
| Si | SiO₂ | Si + O₂ → SiO₂ |
| Mn | MnO | Mn + ½O₂ → MnO |
| P | P₂O₅ | 2P + 5/2 O₂ → P₂O₅ |
| Fe | FeO | Fe + ½O₂ → FeO |
| C | CO, CO₂ | C + ½O₂ → CO, then CO + ½O₂ → CO₂ for the post-combusted share |


### 4. Slag and quicklime

The slag contains the oxides of the charge, SiO₂, MnO and P₂O₅ from the refining, and FeO. The calcitic and dolomitic quicklime additions are solved as a linear system so that the slag meets the target basicity and MgO saturation.

### 5. Gas and oxygen

The carbon oxidized plus the carbon injected forms CO. The share `post_combustion_pct` of that CO is burned to CO₂ in the furnace, and its extra oxygen is counted. The oxygen volume used in the whole refining process is:

```
V_O2 = m_O / (2 · 15.999) · 22.4        m_O in kg, V_O2 in Nm³
```

with `m_O` the sum of the oxygen for C, Si, Mn, P and Fe.

### 6. Convergence

The targets depend on the final steel mass, which depends on what was oxidized. The balance is solved by fixed-point iteration on the steel mass, with a tolerance of 1 g and at most 50 iterations. If it does not converge, the API answers 422.

### Main KPI

| KPI | Definition |
|---|---|
| Metallic yield | liquid steel / metallic charge, % |
| Oxygen usage | O₂ volume / liquid steel, Nm³/t |
| Slag | slag mass / liquid steel, kg/t |

## Process parameters

Defaults live in `backend/src/eaf_model/data/default_process_parameters.json`.

| Parameter | Default | In the mass balance | Overridable in the API |
|---|---|---|---|
| `electrode_kg_per_t_liquid` | 2.0 kg/t | yes | no |
| `ch4_nm3_per_t_charge` | 5 Nm³/t | yes | no |
| `post_combustion_pct` | 20 % | yes | no |
| `slag_feo_pct` | 25 % | yes | yes |
| `slag_mgo_saturation_pct` | 9 % | yes | yes |
| `slag_basicity` | 2.0 | yes | yes |
| `tap_temperature_c` | 1600 °C | no | no |
| `electric_energy_loss_pct` | 20 % | no | no |

The last two are reserved for the energy balance.

## API

| Method | Path | Returns |
|---|---|---|
| `POST` | `/mass-balance` | mass balance of one heat |
| `GET` | `/scraps` | scrap catalog: yield and composition of each material |
| `GET` | `/materials` | alloys and fluxes catalog |

`POST /mass-balance` takes the charge in tonnes per material, keyed by the catalog id, the steel grade and, optionally, the three slag parameters edited by the user. The limits below are illustrative.

```json
{
  "metallic_mix": {
    "pig_iron": 42,
    "shredded": 30,
    "heavy_melt_scrap_1": 30,
    "hbi": 6,
    "commercial_scrap": 12
  },
  "selected_steel_grade": {
    "id": "low_carbon",
    "name": "Low carbon",
    "element_limits": [
      { "element": "c", "min_pct": 0.03, "max_pct": 0.08 },
      { "element": "si", "min_pct": null, "max_pct": 0.03 },
      { "element": "mn", "min_pct": 0.1, "max_pct": 0.3 },
      { "element": "p", "min_pct": null, "max_pct": 0.02 },
      { "element": "s", "min_pct": null, "max_pct": 0.03 }
    ]
  },
  "process_parameters": { "slag_basicity": 2.5 }
}
```

The response has one block per step of the model: `initial_steel_info`, `refining_masses`, `carbon_mass_balance`, `silicon_mass_balance`, `manganese_mass_balance`, `phosphorus_mass_balance`, `iron_mass_balance`, `oxygen_mass_balance`, `slag_info` and `final_steel_info`.

Unknown scrap ids, a grade without the maximum of an element and a balance that does not converge return 422 with the reason in `detail`.

## Assumptions and limitations

- Only the process thermodynamics is modeled.
- Oxygen comes only from the lance.
- Elements are C, Si, Mn, P and S. Residuals such as Cu, Ni and Cr are not tracked.
- Sulfur is not removed during primary refining, as its content cannot be adjusted at this process.
- Only solid pig iron is charged. Hot metal is not supported.
- Dust and fume losses are not in the mass balance.
- The post-combustion share is a fixed input.

## Frontend

Next.js (App Router), Tailwind CSS v4, shadcn/ui on Base UI, react-hook-form and Zod.

The screen has three steps (charge, steel composition at tapping, furnace settings) and a schematic of the furnace in SVG. After a calculation it shows the inputs and outputs on the schematic, the main indicators, the reactions of primary refining and the slag composition. The composition and metallic yield of each scrap are shown on its row of the charge.

API types are generated from the OpenAPI schema, and the responses are validated at runtime with Zod.

## Running locally

Requirements: Python 3.14 with [uv](https://docs.astral.sh/uv/), and Node.js.

Backend:

```bash
cd backend
uv sync
uv run uvicorn api.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev
```

The app runs at `http://localhost:3000`.

## Roadmap

- Energy balance: electricity and chemical heat against the heat in the steel and slag.
- Charge cost optimizer on top of the mass and energy balances.