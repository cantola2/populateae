# Populate AE

A ScriptUI Panel for After Effects that scatters selected 3D layers in X, Y, and Z space — driven by six switchable noise algorithms and a live control null.

---

## Install

1. Copy `Populate AE.jsx` to your ScriptUI Panels folder:

   | Platform | Path |
   |----------|------|
   | macOS | `/Applications/Adobe After Effects <version>/Scripts/ScriptUI Panels/` |
   | Windows | `C:\Program Files\Adobe\Adobe After Effects <version>\Support Files\Scripts\ScriptUI Panels\` |

2. Restart After Effects (or use *File > Scripts > Re-run Last Script* if AE is already open).
3. Open the panel via **Window > Populate AE.jsx**.

> No additional permissions are needed. This script only modifies layer properties inside your composition.

---

## Workflow

1. Open a composition.
2. Select the layers you want to scatter (any type — 2D layers will be promoted to 3D automatically).
3. Set your preferred defaults in the panel.
4. Click **SCATTER**.

The script will:
- Create a null named **SCATTER CONTROL** at the centre of your comp.
- Add all controls as effects on that null (visible in the Effect Controls panel).
- Write a position expression on each selected layer that reads from **SCATTER CONTROL** live.

After that, **all animation and adjustment happens on SCATTER CONTROL** — not in the panel.

---

## Panel Controls

These set the *initial* values written to SCATTER CONTROL when you first scatter. After that, adjust them directly on the null.

| Control | Purpose |
|---------|---------|
| **Algorithm** | Scatter distribution type (see below) |
| **Scatter X** | Maximum offset range on the X axis (px) |
| **Scatter Y** | Maximum offset range on the Y axis (px) |
| **Scatter Z** | Maximum offset range on the Z axis (px) |
| **Influence** | Global multiplier on all scatter offsets (0 = no scatter) |
| **Scale** | How "zoomed in" the noise space is per layer; lower = smoother spread, higher = more chaotic |
| **Detail** | Fractal octave count (used by Fractal Noise algorithm; ignored by others) |
| **Seed** | Shifts all layer positions simultaneously; keyframe this for animated re-shuffles |

---

## Algorithms

| # | Name | Character |
|---|------|-----------|
| 1 | **Random** | Pure random, fully incoherent between layers |
| 2 | **Noise** | Single-octave Perlin noise; smooth gradient |
| 3 | **Fractal Noise** | fBm (fractal Brownian motion); layered detail controlled by **Detail** |
| 4 | **Voronoi** | Cell-based; layers cluster around implicit feature points |
| 5 | **Cellular** | Hash-based deterministic noise; similar to Random but seeded differently |
| 6 | **Halton** | Low-discrepancy quasi-random sequence; very even coverage, no clumping |

Switch algorithms at any time — the expressions update instantly.

---

## SCATTER CONTROL — Effects

All sliders on the SCATTER CONTROL null are fully animatable:

```
SCATTER CONTROL
  ├── Algorithm        (Slider: 1=Random, 2=Noise, 3=Fractal Noise, 4=Voronoi, 5=Cellular, 6=Halton)
  ├── Scatter X        (Slider, px)
  ├── Scatter Y        (Slider, px)
  ├── Scatter Z        (Slider, px)
  ├── Influence        (Slider, multiplier)
  ├── Scale            (Slider)
  ├── Detail           (Slider, integer)
  ├── Seed             (Slider, integer)
  └── Use Origin       (Checkbox)
```

**Use Origin** (checkbox):
- **Off** (default): each layer scatters relative to its own original position — non-destructive offset mode.
- **On**: all layers scatter relative to the SCATTER CONTROL null's world position — useful for forming a cloud around a single point.

---

## Action Buttons

| Button | Function |
|--------|----------|
| **SCATTER** | Creates/reuses SCATTER CONTROL, writes expressions. Safe to click again — the null and its effects are not duplicated. |
| **Re-link Selection** | Rewrites expressions on selected layers while preserving their original UID and base position. Use this if expressions break after moving the script or renaming the null. |
| **Remove** | Clears the scatter expression from selected layers and restores any expression they had before scattering. |

---

## Tips

- **Animate Seed** on SCATTER CONTROL to smoothly morph the scatter cloud — no keyframes needed on individual layers.
- **Keyframe Influence from 0 → 1** to animate layers flying out to their scattered positions from their original locations.
- **Keyframe Scatter X/Y/Z** independently to create directional scatter (e.g. flat disc vs. sphere).
- **Algorithm** is a slider (value 1–6) in Effect Controls — keyframe it to switch algorithms over time, or just type a number directly.
- The null's position can be animated normally; in **Use Origin** mode, the entire scatter cloud follows it.
- All expressions are self-contained in each layer — no external file dependencies.

---

## Compatibility

- After Effects CC 2019 (16.x) and later.
- The **Algorithm** dropdown uses `ADBE Dropdown Control` (available since AE 2020 / 17.0.1). On older builds it falls back to a slider where 1 = Random … 6 = Halton.
- Works with both Legacy and Modern (V8) expression engines.
