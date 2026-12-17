export type FurnaceView = "mass" | "energy";

/** Flow identifiers use the same snake_case style as the API contract. */
export type FlowId =
    // Mass balance (t)
    | "scrap"
    | "lime"
    | "oxygen"
    | "carbon"
    // Energy balance (MWh)
    | "electricity"
    | "iron_oxidation"
    | "carbon_burning"
    | "smp_oxidation"
    // Outputs, shared by both views
    | "steel"
    | "slag";

/**
 * Value per flow: tonnes in the "mass" view, MWh in the "energy" view. A missing flow is not drawn.
 * The diagram shows the small mass flows in kg, but they are still passed in tonnes.
 */
export type FurnaceFlows = Partial<Record<FlowId, number>>;

/**
 * - "idle": empty furnace, electrodes off.
 * - "calculating": electrodes switched on and pulsing, no flows drawn yet.
 * - "done": bath filled, electrodes at full glow, flows drawn.
 */
export type FurnaceStatus = "idle" | "calculating" | "done";

/** The status/flows pair the diagram accepts. Handy as the type of a parent's state. */
export type FurnaceDiagramState =
    | { status: "idle" | "calculating"; flows?: undefined }
    | { status: "done"; flows: FurnaceFlows };