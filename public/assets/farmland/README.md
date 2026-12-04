# Farmland

The kit for growing crops on movable plots; see the **FarmPlot** component for how the pieces combine. All 16×16, shown at ×4 (64px) in the field.

- **Plots**: `plot-dry`, `plot-watered` (darker soil, water glints), and `plot-empty-slot` (grass with a dashed outline, shown on free cells while a plot is being moved). Each plot has its own 1px rim so neighbouring plots stay distinct.
- **Frames** (overlays): `frame-selected`, `frame-drop-ok`, `frame-drop-blocked`.
- **Growth** (transparent overlays that sit on a plot): `grow-0-seeds` and `grow-1-sprout` are shared by every crop; then `<crop>-2-young` and `<crop>-3-ripe` for wheat, corn, carrot, pumpkin, tomato and lettuce; `grow-withered` for a crop that went thirsty.
- **Seeds**: one packet per crop (`seeds-<crop>`, its colour band matches the crop) and `seed-bag` for the Plant tool.
- **Tools**: `tool-move`, `tool-watering-can`, `tool-hoe`, `tool-sickle`.

The water splash is in **Animation strips** (`water-splash-16x16-4f`).
